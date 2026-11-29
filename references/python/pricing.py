from collections.abc import Callable, Sequence

PricingRule = Callable[[int], int]
MAX_SAFE_CENTS = 2**53 - 1


def _money(value: int) -> int:
    if type(value) is not int or not 0 <= value <= MAX_SAFE_CENTS:
        raise ValueError("Money must be nonnegative, safe integer cents")
    return value


def percentage_off(percent: int) -> PricingRule:
    if type(percent) is not int or not 0 <= percent <= 100:
        raise ValueError("Percentage must be an integer from 0 to 100")
    return lambda subtotal: subtotal - subtotal * percent // 100


def fixed_off(cents: int) -> PricingRule:
    _money(cents)
    return lambda subtotal: max(0, subtotal - cents)


def quote(subtotal: int, rules: Sequence[PricingRule], minimum: int = 0) -> int:
    _money(subtotal)
    _money(minimum)
    if minimum > subtotal:
        raise ValueError("Minimum cannot exceed the original subtotal")
    total = subtotal
    for rule in rules:
        total = _money(rule(total))
    return max(minimum, total)
