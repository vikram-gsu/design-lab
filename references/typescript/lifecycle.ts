export type OrderState = "draft" | "paid" | "shipped" | "cancelled" | "refunded";
export type OrderEvent = "pay" | "ship" | "cancel" | "refund";
export type Order = { readonly id: string; readonly state: OrderState };

const transitions: Record<OrderState, Partial<Record<OrderEvent, OrderState>>> = {
  draft: { pay: "paid", cancel: "cancelled" },
  paid: { ship: "shipped", refund: "refunded" },
  shipped: {},
  cancelled: {},
  refunded: {},
};

export function transition(order: Order, event: OrderEvent): Order {
  const target = transitions[order.state][event];
  if (target === undefined) {
    throw new RangeError(`Cannot ${event} an order in state ${order.state}`);
  }
  return { ...order, state: target };
}
