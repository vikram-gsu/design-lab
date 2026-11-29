from collections.abc import Callable
from dataclasses import dataclass
from typing import Generic, TypeVar

T = TypeVar("T")


@dataclass(frozen=True)
class DeliveryReport:
    delivered: int
    errors: tuple[Exception, ...]


class EventHub(Generic[T]):
    def __init__(self):
        self._listeners: dict[int, Callable[[T], None]] = {}
        self._next_token = 0

    def subscribe(self, listener: Callable[[T], None]) -> Callable[[], None]:
        token = self._next_token
        self._next_token += 1
        self._listeners[token] = listener

        def unsubscribe() -> None:
            self._listeners.pop(token, None)

        return unsubscribe

    def publish(self, event: T) -> DeliveryReport:
        delivered = 0
        errors: list[Exception] = []
        for listener in tuple(self._listeners.values()):
            try:
                listener(event)
                delivered += 1
            except Exception as error:
                errors.append(error)
        return DeliveryReport(delivered, tuple(errors))
