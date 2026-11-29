# dict type definition with keys as percentage discount, fixed amount discount
class Promotion:
    def __init__(self, percentage_discount: int = 0, fixed_amount_discount: float = 0):
        self.percentage_discount = percentage_discount
        self.fixed_amount_discount = fixed_amount_discount


class PricingRule:
    def __init__(self):
        self.promotion = None

    def get_promotion(self):
        return self.promotion

    def set_promotion(self, promotion: Promotion):
        self.promotion = promotion

    def _validate_promotion(self):
        if self.promotion:
            if self.promotion.percentage_discount < 0 or self.promotion.percentage_discount > 100:
                raise ValueError("Percentage discount must be between 0 and 100")
            if self.promotion.fixed_amount_discount < 0:
                raise ValueError("Fixed amount discount must be non-negative")

    def _round_final_price(self, price: float):
        roundedPrice = round(price, 0)
        return roundedPrice if roundedPrice > 0 else 0

    def calculate_price(self, base_price: float):
        self._validate_promotion()
        if self.promotion and self.promotion.percentage_discount:
            base_price = base_price * (1 - self.promotion.percentage_discount / 100)
        if self.promotion and self.promotion.fixed_amount_discount:
            base_price = base_price - self.promotion.fixed_amount_discount
        return self._round_final_price(base_price)


pricing_rule = PricingRule()
promotion = Promotion(percentage_discount=10)
pricing_rule.set_promotion(promotion)
print(pricing_rule.calculate_price(100))
