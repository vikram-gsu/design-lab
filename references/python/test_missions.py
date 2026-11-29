import json
import unittest

from pricing import fixed_off, percentage_off, quote
from importer import Payment, from_cedar, from_river, normalize
from lifecycle import Order, transition
from notifications import EventHub
from history import Append, Replace, TextHistory
from reports import Report, Row, create_renderer, export_report, with_footer


class PricingTests(unittest.TestCase):
    def test_policy_order_changes_the_total(self):
        self.assertEqual(quote(10000, [fixed_off(1000), percentage_off(10)]), 8100)
        self.assertEqual(quote(10000, [percentage_off(10), fixed_off(1000)]), 8000)

    def test_minimum_is_enforced_after_discounts(self):
        self.assertEqual(quote(1000, [fixed_off(300), percentage_off(10)], 700), 700)

    def test_invalid_money_or_policy_result_is_rejected(self):
        with self.assertRaises((ValueError, TypeError)):
            quote(12.5, [])
        with self.assertRaises((ValueError, TypeError)):
            quote(100, [lambda _: float("nan")])
        with self.assertRaises((ValueError, TypeError)):
            percentage_off(101)


class ImporterTests(unittest.TestCase):
    def test_two_provider_shapes_normalize_to_one_contract(self):
        cedar = {"transaction_id": "c1", "total_cents": 1299, "currency": "USD"}
        river = {"reference": "r1", "amount": "12.30", "currency": "USD"}
        self.assertEqual(normalize(cedar, from_cedar), Payment("c1", 1299, "USD"))
        self.assertEqual(from_river(river), Payment("r1", 1230, "USD"))

    def test_bad_values_are_not_replaced_with_default_payments(self):
        for amount in ("-1.00", "12.345"):
            with self.subTest(amount=amount), self.assertRaises((ValueError, TypeError)):
                from_river({"reference": "r1", "amount": amount, "currency": "USD"})
        with self.assertRaises((ValueError, TypeError)):
            from_cedar({"transaction_id": "c1", "total_cents": -1, "currency": "USD"})
        with self.assertRaises((ValueError, TypeError)):
            from_river({"reference": "r1", "amount": "12.30", "currency": "unknown"})


class LifecycleTests(unittest.TestCase):
    def test_refund_creates_a_new_state_without_mutation(self):
        paid = Order("o1", "paid")
        self.assertEqual(transition(paid, "refund"), Order("o1", "refunded"))
        self.assertEqual(paid.state, "paid")

    def test_cancellation_after_shipment_is_rejected(self):
        with self.assertRaises(ValueError):
            transition(Order("o1", "shipped"), "cancel")


class NotificationTests(unittest.TestCase):
    def test_unsubscribe_during_delivery_affects_the_next_publish(self):
        hub = EventHub[str]()
        received = []
        unsubscribe_second = lambda: None

        def first(event):
            received.append(f"first:{event}")
            unsubscribe_second()

        hub.subscribe(first)
        unsubscribe_second = hub.subscribe(lambda event: received.append(f"second:{event}"))
        hub.publish("one")
        hub.publish("two")
        self.assertEqual(received, ["first:one", "second:one", "first:two"])

    def test_errors_are_reported_while_other_subscribers_receive_the_event(self):
        hub = EventHub[int]()
        received = []

        def broken(_):
            raise RuntimeError("mailbox unavailable")

        hub.subscribe(broken)
        hub.subscribe(received.append)
        report = hub.publish(7)
        self.assertEqual(received, [7])
        self.assertEqual(report.delivered, 1)
        self.assertEqual([str(error) for error in report.errors], ["mailbox unavailable"])

    def test_duplicate_registrations_have_independent_unsubscribe_handles(self):
        hub = EventHub[int]()
        received = []
        unsubscribe = hub.subscribe(received.append)
        hub.subscribe(received.append)
        unsubscribe()
        unsubscribe()
        hub.publish(3)
        self.assertEqual(received, [3])


class HistoryTests(unittest.TestCase):
    def test_undo_redo_and_branching_history(self):
        history = TextHistory("a")
        history.execute(Append("b"))
        history.execute(Append("c"))
        self.assertEqual(history.undo(), "ab")
        self.assertEqual(history.redo(), "abc")
        history.undo()
        self.assertEqual(history.execute(Append("!")), "ab!")
        with self.assertRaises(ValueError):
            history.redo()

    def test_failed_edit_preserves_the_previous_future(self):
        history = TextHistory("a")
        history.execute(Append("b"))
        history.undo()
        with self.assertRaises(ValueError):
            history.execute(Replace("missing", "x"))
        self.assertEqual(history.text, "a")
        self.assertEqual(history.redo(), "ab")


class ReportTests(unittest.TestCase):
    def setUp(self):
        self.report = Report("Sales", (Row("North", 1200), Row("South", 500)))

    def test_rendering_is_composable_and_writing_is_explicit(self):
        written = []
        renderer = with_footer(create_renderer("text"), "Internal")
        expected = "Sales\nNorth: 1200\nSouth: 500\nInternal"
        self.assertEqual(renderer(self.report), expected)
        self.assertEqual(written, [])
        self.assertEqual(export_report(self.report, renderer, written.append), expected)
        self.assertEqual(written, [expected])

    def test_configuration_selects_a_renderer_or_explicitly_fails(self):
        rendered = json.loads(create_renderer("json")(self.report))
        self.assertEqual(
            rendered,
            {
                "title": "Sales",
                "rows": [
                    {"name": "North", "cents": 1200},
                    {"name": "South", "cents": 500},
                ],
            },
        )
        with self.assertRaises(ValueError):
            create_renderer("mystery")


if __name__ == "__main__":
    unittest.main()
