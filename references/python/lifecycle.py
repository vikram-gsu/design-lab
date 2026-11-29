from dataclasses import dataclass, replace
from typing import Literal

OrderState = Literal["draft", "paid", "shipped", "cancelled", "refunded"]
OrderEvent = Literal["pay", "ship", "cancel", "refund"]


@dataclass(frozen=True)
class Order:
    id: str
    state: OrderState


TRANSITIONS: dict[OrderState, dict[OrderEvent, OrderState]] = {
    "draft": {"pay": "paid", "cancel": "cancelled"},
    "paid": {"ship": "shipped", "refund": "refunded"},
    "shipped": {},
    "cancelled": {},
    "refunded": {},
}


def transition(order: Order, event: OrderEvent) -> Order:
    target = TRANSITIONS.get(order.state, {}).get(event)
    if target is None:
        raise ValueError(f"Cannot {event} an order in state {order.state}")
    return replace(order, state=target)
