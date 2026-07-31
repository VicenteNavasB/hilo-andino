"""
Pruebas de coherencia del modelo financiero de Hilo Andino.
Ejecutar con: python3 tests/test_financial_model.py
"""
import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src", "models"))
import financial_model as fm  # noqa: E402


def test_export_share_grows_each_year():
    a = fm.ASSUMPTIONS
    revenue = fm.build_revenue_schedule(a)
    assert revenue[-1]["pct_exportacion"] > revenue[0]["pct_exportacion"], \
        "El peso de la exportación en los ingresos debe crecer con el tiempo (crece más rápido que la venta nacional)"


def test_npv_zero_at_irr():
    a = fm.ASSUMPTIONS
    revenue = fm.build_revenue_schedule(a)
    _, _, fcl = fm.build_free_cash_flow(a, revenue, "opcion_a_credito_bancario")
    rate = fm.irr(fcl)
    assert rate is not None
    van_at_irr = fm.npv(rate, fcl)
    assert abs(van_at_irr) < 1.0, f"El VAN calculado a la TIR debería ser ~0, fue {van_at_irr}"


def test_fx_sensitivity_moves_van_in_expected_direction():
    a = fm.ASSUMPTIONS
    peor = fm.run_scenario(a, "opcion_a_credito_bancario", export_fx_multiplier=0.85)
    base = fm.run_scenario(a, "opcion_a_credito_bancario", export_fx_multiplier=1.0)
    mejor = fm.run_scenario(a, "opcion_a_credito_bancario", export_fx_multiplier=1.10)
    assert peor["van"] < base["van"] < mejor["van"], \
        "Un tipo de cambio menos favorable debe reducir el VAN, y uno más favorable debe aumentarlo"


def test_wacc_between_cost_of_debt_and_equity():
    a = fm.ASSUMPTIONS
    w = fm.wacc(a, "opcion_a_credito_bancario")
    assert w["kd_after_tax"] <= w["wacc"] <= w["ke"] + 1e-6


if __name__ == "__main__":
    test_export_share_grows_each_year()
    test_npv_zero_at_irr()
    test_fx_sensitivity_moves_van_in_expected_direction()
    test_wacc_between_cost_of_debt_and_equity()
    print("Todas las pruebas pasaron correctamente.")
