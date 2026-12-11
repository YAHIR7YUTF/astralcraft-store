DB_PATH = "astralcraft.db"
HOST = "127.0.0.1"
PORT = 5000

COUPON_DISCOUNTS = {
    "ASTRAL20": 0.20,
    "COSMOS10": 0.10,
}


def compute_order_total(items: list, coupon_code: str | None) -> float:
    subtotal = sum(float(item["price"]) * int(item["quantity"]) for item in items)
    code = (coupon_code or "").strip().upper()
    discount = COUPON_DISCOUNTS.get(code, 0.0)
    return round(max(0.0, subtotal * (1.0 - discount)), 2)