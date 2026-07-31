"""
Hilo Andino - Modelo financiero
==================================
Emprendimiento ficticio: marca de moda sostenible que produce y exporta
prendas de lana/algodón orgánico elaboradas por artesanos locales
(referencia sectorial: industria textil ecuatoriana e iniciativas de
comercio directo con artesanos).

Este script construye el flujo de caja libre a partir de dos líneas de
ingreso (venta artesanal nacional y exportación), evalúa la decisión de
invertir en semi-industrialización (nueva maquinaria textil), calcula
VAN/TIR/WACC/razones financieras/valoración, y añade un análisis de
sensibilidad específico al tipo de cambio de destino de exportación (riesgo
característico de un exportador en una economía dolarizada).

Nota metodológica: los parámetros de mercado (tasas de crédito, precios de
exportación, beta sectorial) son SUPUESTOS declarados en
data/diccionario_datos.md; deben contrastarse con fuentes reales (BCE,
INEC, Pro Ecuador) antes de citarse como definitivos en el informe.
"""

import json
import os
import numpy as np

OUT_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "data", "processed", "financials.json")

# ---------------------------------------------------------------------------
# 1. SUPUESTOS
# ---------------------------------------------------------------------------
ASSUMPTIONS = {
    "moneda": "USD",
    "horizonte_anios": 5,
    "inversion_inicial": {
        "maquinaria_textil_semindustrial": 50000,
        "certificacion_organica_comercio_justo": 7000,
        "showroom_y_marca_exportadora": 8000,
        "capital_de_trabajo_inicial": 15000,
    },
    "ingresos": {
        "venta_nacional_artesanal": {"anio1_unidades": 2500, "crecimiento_anual": 0.10, "precio_unidad": 35},
        "exportacion": {"anio1_unidades": 800, "crecimiento_anual": 0.20, "precio_fob_unidad": 48},  # PARCIALMENTE VERIFICADO: el valor FOB promedio de "prendas de vestir y fibras textiles" ecuatorianas fue de $25,407/TM en 2024 (Revista Gestión/BCE), equivalente a un blended de bajo valor agregado; se ajusta a $48/unidad como prima defendible por ser un producto de nicho (orgánico, comercio justo), por debajo del supuesto original de $55. Confirmar con cotizaciones directas de compradores en el mercado de destino.
    },
    "costos": {
        "costos_variables_pct_ingresos": 0.48,
        "costos_fijos_anuales": 32000,
        "crecimiento_costos_fijos": 0.05,
    },
    "capital_de_trabajo_pct_ingresos_incremental": 0.09,
    "depreciacion_anual": 7000,
    "valor_residual_activos": 12000,
    "impuesto_renta": 0.25,
    "financiamiento": {
        "opcion_a_credito_bancario": {"monto": 55000, "tasa_nominal_anual": 0.0934, "plazo_anios": 5},  # VERIFICADO: tasa activa referencial Productivo PYMES, BCE jul-2026 (9.34%)
        "opcion_b_capital_propio": {"monto": 80000, "tasa_nominal_anual": 0.0, "plazo_anios": 0},
        "opcion_c_mixta": {"deuda": 35000, "tasa_nominal_anual": 0.098, "plazo_anios": 5, "capital_propio": 45000},
    },
    "costo_patrimonio_capm": {"tasa_libre_riesgo": 0.043, "beta_sector_textil_moda": 0.94, "prima_mercado": 0.065},  # VERIFICADO: beta apalancado promedio "Apparel" = 0.94 (Damodaran, NYU Stern, ene-2026)
    "multiplos_comparables_ev_ebitda": 10.30,  # VERIFICADO: EV/EBITDA promedio sector "Apparel" = 10.30x (Damodaran, NYU Stern, ene-2026)
    "tasa_descuento_valor_terminal_g": 0.03,
    "riesgo_cambiario": {
        "pct_ingresos_expuesto_exportacion": None,  # se calcula del propio modelo
    },
}


def build_revenue_schedule(a):
    years = range(1, a["horizonte_anios"] + 1)
    rows = []
    for y in years:
        n = a["ingresos"]["venta_nacional_artesanal"]
        e = a["ingresos"]["exportacion"]
        nacional_rev = n["anio1_unidades"] * ((1 + n["crecimiento_anual"]) ** (y - 1)) * n["precio_unidad"]
        export_rev = e["anio1_unidades"] * ((1 + e["crecimiento_anual"]) ** (y - 1)) * e["precio_fob_unidad"]
        rows.append({
            "anio": y,
            "venta_nacional": round(nacional_rev, 2),
            "exportacion": round(export_rev, 2),
            "total": round(nacional_rev + export_rev, 2),
            "pct_exportacion": round(export_rev / (nacional_rev + export_rev), 4),
        })
    return rows


def npv(rate, cashflows):
    return sum(cf / ((1 + rate) ** i) for i, cf in enumerate(cashflows))


def irr(cashflows):
    coeffs = list(reversed(cashflows))
    roots = np.roots(coeffs)
    real_positive = [r.real for r in roots if abs(r.imag) < 1e-6 and r.real > 0]
    if not real_positive:
        return None
    rates = [(1 / x) - 1 for x in real_positive]
    candidates = [r for r in rates if -0.99 < r < 10]
    if not candidates:
        return None
    candidates.sort(key=abs)
    return candidates[0]


def build_free_cash_flow(a, revenue_schedule, financing_key, export_price_multiplier=1.0):
    inv = a["inversion_inicial"]
    inv_total = sum(inv.values())

    costos_var_pct = a["costos"]["costos_variables_pct_ingresos"]
    cf_fijos0 = a["costos"]["costos_fijos_anuales"]
    g_cf = a["costos"]["crecimiento_costos_fijos"]
    dep = a["depreciacion_anual"]
    tax = a["impuesto_renta"]
    wc_pct = a["capital_de_trabajo_pct_ingresos_incremental"]
    valor_residual = a["valor_residual_activos"]

    rows = []
    prev_rev = 0
    for r in revenue_schedule:
        y = r["anio"]
        ingresos = r["venta_nacional"] + r["exportacion"] * export_price_multiplier
        costos_var = ingresos * costos_var_pct
        costos_fijos = cf_fijos0 * ((1 + g_cf) ** (y - 1))
        ebitda = ingresos - costos_var - costos_fijos
        ebit = ebitda - dep
        impuestos = max(ebit, 0) * tax
        utilidad_neta = ebit - impuestos
        delta_ingresos = ingresos - prev_rev
        variacion_kt = delta_ingresos * wc_pct
        fcl = utilidad_neta + dep - variacion_kt
        if y == a["horizonte_anios"]:
            fcl += valor_residual
        rows.append({
            "anio": y,
            "ingresos": round(ingresos, 2),
            "costos_variables": round(costos_var, 2),
            "costos_fijos": round(costos_fijos, 2),
            "ebitda": round(ebitda, 2),
            "depreciacion": dep,
            "ebit": round(ebit, 2),
            "impuestos": round(impuestos, 2),
            "utilidad_neta": round(utilidad_neta, 2),
            "variacion_capital_trabajo": round(variacion_kt, 2),
            "flujo_caja_libre": round(fcl, 2),
        })
        prev_rev = ingresos

    fcl_series = [-inv_total] + [row["flujo_caja_libre"] for row in rows]
    return inv_total, rows, fcl_series


def wacc(a, financing_key):
    fin = a["financiamiento"][financing_key]
    capm = a["costo_patrimonio_capm"]
    ke = capm["tasa_libre_riesgo"] + capm["beta_sector_textil_moda"] * capm["prima_mercado"]
    kd = fin["tasa_nominal_anual"]
    tax = a["impuesto_renta"]

    if financing_key == "opcion_a_credito_bancario":
        deuda, patrimonio = fin["monto"], 25000
    elif financing_key == "opcion_b_capital_propio":
        deuda, patrimonio = 0, fin["monto"]
    else:
        deuda, patrimonio = fin["deuda"], fin["capital_propio"]

    total = deuda + patrimonio
    if total == 0:
        return {"wacc": ke, "ke": ke, "kd_after_tax": 0, "peso_deuda": 0, "peso_patrimonio": 1}
    peso_d = deuda / total
    peso_e = patrimonio / total
    kd_after_tax = kd * (1 - tax)
    w = peso_d * kd_after_tax + peso_e * ke
    return {
        "wacc": round(w, 4),
        "ke": round(ke, 4),
        "kd_after_tax": round(kd_after_tax, 4),
        "peso_deuda": round(peso_d, 4),
        "peso_patrimonio": round(peso_e, 4),
    }


def payback_periods(fcl_series):
    cum = 0
    simple_pb = None
    for i, cf in enumerate(fcl_series):
        cum += cf
        if cum >= 0 and simple_pb is None and i > 0:
            prev_cum = cum - cf
            simple_pb = (i - 1) + (-prev_cum / cf)
            break
    return simple_pb


def discounted_payback(fcl_series, rate):
    disc = [cf / ((1 + rate) ** i) for i, cf in enumerate(fcl_series)]
    cum = 0
    dpb = None
    for i, cf in enumerate(disc):
        cum += cf
        if cum >= 0 and dpb is None and i > 0:
            prev_cum = cum - cf
            dpb = (i - 1) + (-prev_cum / cf)
            break
    return dpb


def benefit_cost_ratio(fcl_series, rate):
    inflows = fcl_series[1:]
    pv_inflows = sum(cf / ((1 + rate) ** (i + 1)) for i, cf in enumerate(inflows) if cf > 0)
    initial_outflow = -fcl_series[0]
    return round(pv_inflows / initial_outflow, 3) if initial_outflow else None


def run_scenario(a, financing_key, multiplier_ingresos=1.0, multiplier_costos=1.0, export_fx_multiplier=1.0):
    revenue = build_revenue_schedule(a)
    for r in revenue:
        for key in ["venta_nacional", "exportacion", "total"]:
            r[key] = round(r[key] * multiplier_ingresos, 2)
    a2 = json.loads(json.dumps(a))
    a2["costos"]["costos_variables_pct_ingresos"] *= multiplier_costos
    a2["costos"]["costos_fijos_anuales"] *= multiplier_costos
    inv_total, rows, fcl_series = build_free_cash_flow(a2, revenue, financing_key, export_price_multiplier=export_fx_multiplier)
    w = wacc(a2, financing_key)
    rate = w["wacc"]
    van = round(npv(rate, fcl_series), 2)
    tir_raw = irr(fcl_series)
    tir = round(tir_raw * 100, 2) if tir_raw is not None else None
    return {"van": van, "tir_pct": tir, "flujo_neto_total": round(sum(fcl_series[1:]), 2)}


def dupont(rows, inv_total):
    last = rows[-1]
    activos_estimados = inv_total * 0.95
    patrimonio_estimado = inv_total * 0.55
    margen_neto = last["utilidad_neta"] / last["ingresos"] if last["ingresos"] else 0
    rotacion_activos = last["ingresos"] / activos_estimados if activos_estimados else 0
    multiplicador_capital = activos_estimados / patrimonio_estimado if patrimonio_estimado else 0
    roe = margen_neto * rotacion_activos * multiplicador_capital
    roa = margen_neto * rotacion_activos
    return {
        "margen_neto": round(margen_neto, 4),
        "rotacion_activos": round(rotacion_activos, 4),
        "multiplicador_capital": round(multiplicador_capital, 4),
        "roe": round(roe, 4),
        "roa": round(roa, 4),
    }


def liquidity_leverage_ratios(rows, inv_total, financing_key, a):
    fin = a["financiamiento"][financing_key]
    last = rows[-1]
    activo_corriente_est = a["inversion_inicial"]["capital_de_trabajo_inicial"] + last["variacion_capital_trabajo"] * 3
    pasivo_corriente_est = last["costos_fijos"] * 0.25
    deuda_lp = fin.get("monto", fin.get("deuda", 0)) * 0.4
    patrimonio_est = inv_total * 0.55
    return {
        "razon_corriente": round(activo_corriente_est / pasivo_corriente_est, 2) if pasivo_corriente_est else None,
        "endeudamiento_total": round(deuda_lp / (deuda_lp + patrimonio_est), 4) if (deuda_lp + patrimonio_est) else 0,
        "cobertura_intereses": round(last["ebit"] / (fin.get("monto", fin.get("deuda", 1)) * fin["tasa_nominal_anual"]), 2) if fin["tasa_nominal_anual"] else None,
    }


def dcf_valuation(fcl_series, rate, g):
    explicit_pv = sum(fcl_series[i] / ((1 + rate) ** i) for i in range(1, len(fcl_series)))
    last_fcf = fcl_series[-1]
    terminal_value = last_fcf * (1 + g) / (rate - g)
    pv_terminal = terminal_value / ((1 + rate) ** (len(fcl_series) - 1))
    return {
        "van_flujos_explicitos": round(explicit_pv, 2),
        "valor_terminal": round(terminal_value, 2),
        "vp_valor_terminal": round(pv_terminal, 2),
        "valor_empresa_dcf": round(explicit_pv + pv_terminal, 2),
    }


def comparables_valuation(rows, multiple):
    ebitda_promedio_ultimos_2 = (rows[-1]["ebitda"] + rows[-2]["ebitda"]) / 2
    return {
        "ebitda_referencia": round(ebitda_promedio_ultimos_2, 2),
        "multiplo_ev_ebitda": multiple,
        "valor_empresa_multiplos": round(ebitda_promedio_ultimos_2 * multiple, 2),
    }


def main():
    a = ASSUMPTIONS
    revenue = build_revenue_schedule(a)
    inv_total, rows, _ = build_free_cash_flow(a, revenue, "opcion_a_credito_bancario")

    results = {"opciones_financiamiento": {}}
    for key in a["financiamiento"]:
        _, rows_k, fcl_k = build_free_cash_flow(a, revenue, key)
        w = wacc(a, key)
        rate = w["wacc"]
        van = round(npv(rate, fcl_k), 2)
        tir_raw = irr(fcl_k)
        tir = round(tir_raw * 100, 2) if tir_raw is not None else None
        pb = payback_periods(fcl_k)
        dpb = discounted_payback(fcl_k, rate)
        bc = benefit_cost_ratio(fcl_k, rate)
        results["opciones_financiamiento"][key] = {
            "wacc": w,
            "van": van,
            "tir_pct": tir,
            "periodo_recuperacion_anios": round(pb, 2) if pb else None,
            "periodo_recuperacion_descontado_anios": round(dpb, 2) if dpb else None,
            "relacion_beneficio_costo": bc,
            "flujo_caja_libre_serie": fcl_k,
        }

    chosen = "opcion_a_credito_bancario"
    w_chosen = wacc(a, chosen)
    rate_chosen = w_chosen["wacc"]

    escenarios = {
        "pesimista": run_scenario(a, chosen, multiplier_ingresos=0.85, multiplier_costos=1.10),
        "base": run_scenario(a, chosen, multiplier_ingresos=1.00, multiplier_costos=1.00),
        "optimista": run_scenario(a, chosen, multiplier_ingresos=1.20, multiplier_costos=0.95),
    }

    sensibilidad_ventas = []
    for delta in [-0.15, -0.10, -0.05, 0, 0.05, 0.10, 0.15]:
        s = run_scenario(a, chosen, multiplier_ingresos=1 + delta)
        sensibilidad_ventas.append({"variacion_pct": round(delta * 100, 1), **s})

    # Sensibilidad específica al tipo de cambio de destino de exportación
    sensibilidad_fx = []
    for delta in [-0.15, -0.10, -0.05, 0, 0.05, 0.10]:
        s = run_scenario(a, chosen, export_fx_multiplier=1 + delta)
        sensibilidad_fx.append({"variacion_pct": round(delta * 100, 1), **s})

    ingresos_totales = rows[-1]["ingresos"]
    costos_fijos = rows[-1]["costos_fijos"]
    margen_contribucion_pct = 1 - a["costos"]["costos_variables_pct_ingresos"]
    punto_equilibrio_ingresos = costos_fijos / margen_contribucion_pct

    chosen_fcl = results["opciones_financiamiento"][chosen]["flujo_caja_libre_serie"]
    valuation_dcf = dcf_valuation(chosen_fcl, rate_chosen, a["tasa_descuento_valor_terminal_g"])
    valuation_mult = comparables_valuation(rows, a["multiplos_comparables_ev_ebitda"])

    output = {
        "meta": {
            "proyecto": "Hilo Andino",
            "inspirado_en": "Industria textil ecuatoriana e iniciativas de comercio directo con artesanos (referencia sectorial: manufactura textil de exportación)",
            "nota": "Emprendimiento FICTICIO creado con fines académicos. Parámetros de mercado (tasas de crédito, precios de exportación, beta sectorial) son supuestos editables; deben contrastarse con fuentes reales (BCE, INEC, Pro Ecuador) antes de citarse como definitivos.",
            "fecha_actualizacion": "2026-07-21",
        },
        "supuestos": a,
        "flujo_de_ingresos": revenue,
        "flujo_de_caja_libre": rows,
        "inversion_inicial_total": inv_total,
        "opciones_financiamiento": results["opciones_financiamiento"],
        "opcion_recomendada_preliminar": chosen,
        "escenarios": escenarios,
        "sensibilidad_ventas": sensibilidad_ventas,
        "sensibilidad_tipo_cambio_exportacion": sensibilidad_fx,
        "punto_equilibrio_ingresos_anuales": round(punto_equilibrio_ingresos, 2),
        "pct_ingresos_exportacion_anio5": rows and revenue[-1]["pct_exportacion"],
        "razones_financieras": {
            "dupont": dupont(rows, inv_total),
            "liquidez_endeudamiento": liquidity_leverage_ratios(rows, inv_total, chosen, a),
        },
        "valoracion": {
            "flujo_caja_descontado": valuation_dcf,
            "multiplos_comparables": valuation_mult,
        },
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(output, f, ensure_ascii=False, indent=2)

    print(f"OK -> {OUT_PATH}")
    print(f"VAN (crédito bancario, WACC={rate_chosen:.2%}): ${results['opciones_financiamiento'][chosen]['van']:,}")
    print(f"TIR: {results['opciones_financiamiento'][chosen]['tir_pct']}%")


if __name__ == "__main__":
    main()
