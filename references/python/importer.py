from collections.abc import Callable, Mapping
from dataclasses import dataclass
import re
from typing import Literal


@dataclass(frozen=True)
class Payment:
    id: str
    amount_cents: int
    currency: Literal["USD"]


PaymentAdapter = Callable[[object], Payment]


def _record(payload: object) -> Mapping[str, object]:
    if not isinstance(payload, Mapping):
        raise TypeError("Provider payload must be a mapping")
    return payload


def _identity(record: Mapping[str, object], key: str) -> str:
    identity = record.get(key)
    if not isinstance(identity, str) or not identity.strip():
        raise ValueError("Payment identifier must be nonempty text")
    if record.get("currency") != "USD":
        raise ValueError("Only USD is supported; currency must be explicit")
    return identity.strip()


def _cents(value: object) -> int:
    if type(value) is not int or not 0 <= value <= 2**53 - 1:
        raise ValueError("Amount must be nonnegative, safe integer cents")
    return value


def from_cedar(payload: object) -> Payment:
    record = _record(payload)
    return Payment(
        _identity(record, "transaction_id"),
        _cents(record.get("total_cents")),
        "USD",
    )


def from_river(payload: object) -> Payment:
    record = _record(payload)
    identity = _identity(record, "reference")
    amount = record.get("amount")
    if not isinstance(amount, str) or re.fullmatch(r"[0-9]+\.[0-9]{2}", amount) is None:
        raise ValueError("Amount must be a nonnegative decimal with two places")
    whole, fraction = amount.split(".")
    return Payment(identity, _cents(int(whole) * 100 + int(fraction)), "USD")


def normalize(payload: object, adapter: PaymentAdapter) -> Payment:
    return adapter(payload)
