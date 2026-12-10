from decimal import Decimal
from main import PriceRequest, quote

def test_price_quote_with_tax_and_discount():
    result = quote(PriceRequest(nightly_rate=Decimal("1000"), nights=2, guests=2, discount_percent=Decimal("10"), tax_percent=Decimal("12")))
    assert result["subtotal"] == Decimal("1800.00")
    assert result["tax"] == Decimal("216.00")
    assert result["total"] == Decimal("2016.00")

def test_seasonal_multiplier():
    result = quote(PriceRequest(nightly_rate=Decimal("1000"), nights=2, guests=1, seasonal_multiplier=Decimal("1.5")))
    assert result["base"] == Decimal("3000.00")
