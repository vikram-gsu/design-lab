import { describe, expect, it } from "vitest";
import { fixedOff, percentageOff, quote } from "./pricing";
import { fromCedar, fromRiver, normalize } from "./importer";
import { transition } from "./lifecycle";
import { EventHub } from "./notifications";
import { TextHistory } from "./history";
import { createRenderer, exportReport, withFooter } from "./reports";

describe("pricing rules", () => {
  it("applies policies in the caller's chosen order", () => {
    expect(quote(10000, [fixedOff(1000), percentageOff(10)])).toBe(8100);
    expect(quote(10000, [percentageOff(10), fixedOff(1000)])).toBe(8000);
  });

  it("enforces the new minimum after all discounts", () => {
    expect(quote(1000, [fixedOff(300), percentageOff(10)], 700)).toBe(700);
  });

  it("rejects fractional money and invalid policy results", () => {
    expect(() => quote(12.5, [])).toThrow();
    expect(() => quote(100, [() => Number.NaN])).toThrow();
    expect(() => percentageOff(101)).toThrow();
  });
});

describe("provider import", () => {
  it("normalizes two provider representations without leaking their schemas", () => {
    expect(
      normalize({ transaction_id: "c1", total_cents: 1299, currency: "USD" }, fromCedar),
    ).toEqual({ id: "c1", amountCents: 1299, currency: "USD" });
    expect(fromRiver({ reference: "r1", amount: "12.30", currency: "USD" })).toEqual({
      id: "r1",
      amountCents: 1230,
      currency: "USD",
    });
  });

  it("rejects invalid amounts or currencies instead of manufacturing a payment", () => {
    expect(() =>
      fromRiver({ reference: "r1", amount: "-1.00", currency: "USD" }),
    ).toThrow();
    expect(() =>
      fromRiver({ reference: "r1", amount: "12.345", currency: "USD" }),
    ).toThrow();
    expect(() =>
      fromCedar({ transaction_id: "c1", total_cents: -1, currency: "USD" }),
    ).toThrow();
    expect(() =>
      fromRiver({ reference: "r1", amount: "12.30", currency: "unknown" }),
    ).toThrow();
  });
});

describe("order lifecycle", () => {
  it("models a refund as a new state without mutating the paid order", () => {
    const paid = { id: "o1", state: "paid" as const };
    expect(transition(paid, "refund")).toEqual({ id: "o1", state: "refunded" });
    expect(paid.state).toBe("paid");
  });

  it("rejects cancellation after shipment", () => {
    expect(() => transition({ id: "o1", state: "shipped" }, "cancel")).toThrow();
  });
});

describe("notification hub", () => {
  it("uses a delivery snapshot when a subscription changes during publishing", () => {
    const hub = new EventHub<string>();
    const received: string[] = [];
    let unsubscribeSecond = () => {};
    hub.subscribe((event) => {
      received.push(`first:${event}`);
      unsubscribeSecond();
    });
    unsubscribeSecond = hub.subscribe((event) => received.push(`second:${event}`));
    hub.publish("one");
    hub.publish("two");
    expect(received).toEqual(["first:one", "second:one", "first:two"]);
  });

  it("continues delivery and returns subscriber errors explicitly", () => {
    const hub = new EventHub<number>();
    const received: number[] = [];
    hub.subscribe(() => {
      throw new Error("mailbox unavailable");
    });
    hub.subscribe((value) => received.push(value));
    const report = hub.publish(7);
    expect(received).toEqual([7]);
    expect(report.delivered).toBe(1);
    expect(report.errors.map((error) => error.message)).toEqual(["mailbox unavailable"]);
  });

  it("treats duplicate registrations as independent subscriptions", () => {
    const hub = new EventHub<number>();
    const received: number[] = [];
    const listener = (value: number) => received.push(value);
    const unsubscribe = hub.subscribe(listener);
    hub.subscribe(listener);
    unsubscribe();
    unsubscribe();
    hub.publish(3);
    expect(received).toEqual([3]);
  });
});

describe("undoable editor", () => {
  it.each([
    { replacement: "$&", expected: "a$&c" },
    { replacement: "$$", expected: "a$$c" },
    { replacement: "$`", expected: "a$`c" },
    { replacement: "$'", expected: "a$'c" },
  ])(
    "keeps replacement $replacement literal through history",
    ({ replacement, expected }) => {
      const history = new TextHistory("abc");
      expect(history.execute({ type: "replace", find: "b", replacement })).toBe(expected);
      expect(history.undo()).toBe("abc");
      expect(history.redo()).toBe(expected);
    },
  );

  it("restores snapshots and discards the old future after a new edit", () => {
    const history = new TextHistory("a");
    history.execute({ type: "append", text: "b" });
    history.execute({ type: "append", text: "c" });
    expect(history.undo()).toBe("ab");
    expect(history.redo()).toBe("abc");
    history.undo();
    expect(history.execute({ type: "append", text: "!" })).toBe("ab!");
    expect(() => history.redo()).toThrow();
  });

  it("preserves redo history when an edit fails", () => {
    const history = new TextHistory("a");
    history.execute({ type: "append", text: "b" });
    history.undo();
    expect(() =>
      history.execute({ type: "replace", find: "missing", replacement: "x" }),
    ).toThrow();
    expect(history.text).toBe("a");
    expect(history.redo()).toBe("ab");
  });
});

describe("report exporter", () => {
  const report = {
    title: "Sales",
    rows: [
      { name: "North", cents: 1200 },
      { name: "South", cents: 500 },
    ],
  };

  it("composes rendering while keeping output separate until export", () => {
    const written: string[] = [];
    const renderer = withFooter(createRenderer("text"), "Internal");
    expect(renderer(report)).toBe("Sales\nNorth: 1200\nSouth: 500\nInternal");
    expect(written).toEqual([]);
    expect(exportReport(report, renderer, (text) => written.push(text))).toBe(
      "Sales\nNorth: 1200\nSouth: 500\nInternal",
    );
    expect(written).toEqual(["Sales\nNorth: 1200\nSouth: 500\nInternal"]);
  });

  it("selects a structured renderer and rejects an unknown configuration", () => {
    expect(JSON.parse(createRenderer("json")(report))).toEqual(report);
    expect(() => createRenderer("mystery")).toThrow();
  });
});
