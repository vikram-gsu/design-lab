type Promotion = {
  type: "percent" | "number";
  value: number;
};

class PricingRule {
  private promotion?: Promotion;

  getPromotion(): Promotion | undefined {
    return this.promotion;
  }

  setPromotion(promotion: Promotion): void {
    this.promotion = promotion;
  }

  private roundPrice(price: number): number {
    const roundedPrice = Math.round(price);
    return roundedPrice > 0 ? roundedPrice : 0;
  }

  private validatePromotion(promotion: Promotion): boolean {
    if (promotion.type == "percent" && (promotion.value < 0 || promotion.value > 100)) {
      throw new Error(`Percentage value has to be between 0 and 100 inclusive`);
    }

    if (promotion.type == "number" && promotion.value < 0) {
      throw new Error(`Percentage value has to be greater than 0`);
    }
    return true;
  }

  calculatePrice(basePrice: number): number {
    this.promotion && this.validatePromotion(this.promotion);
    if (this.promotion?.type == "percent") {
      basePrice = basePrice * (1 - this.promotion.value / 100);
    }
    if (this.promotion?.type == "number") {
      basePrice = basePrice - this.promotion.value;
    }
    return this.roundPrice(basePrice);
  }
}

let pricingRule = new PricingRule();
pricingRule.setPromotion({ type: "percent", value: 10 });
