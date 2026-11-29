import python from "../../references/python/notifications.py?raw";
import typescript from "../../references/typescript/notifications.ts?raw";
import type { Mission } from "./types";

export const notifications: Mission = {
  id: "notifications",
  number: "04",
  title: "Notification hub",
  category: "Events",
  tagline: "One event. Several reactions. No hidden promises.",
  color: "rose",
  brief: {
    context:
      "A small application announces activity to interested handlers: a visible notification, an audit entry, or a counter. The publisher should not construct or know every handler. Build an in-process subscription mechanism, not a distributed messaging system.",
    requirements: [
      "Allow several handlers to subscribe to one kind of event.",
      "Return an unsubscribe handle for each registration; calling it twice must be safe.",
      "Deliver synchronously in registration order.",
      "Treat two registrations of the same callable as independent subscriptions.",
    ],
    examples: [
      {
        situation: "Two handlers subscribe, then the publisher emits event 7",
        outcome: "Each handler receives 7 once, in registration order",
      },
      {
        situation: "One registration unsubscribes before the next event",
        outcome: "That registration receives no later deliveries",
      },
    ],
    constraints: [
      "No queues, background workers, persistence, network transport, retries, or delivery guarantees across process failures.",
      "Publishing with no subscribers is valid and reports zero deliveries.",
      "Make the synchronous delivery contract explicit; do not imply asynchronous or durable behavior.",
    ],
  },
  attempt: {
    deliverable:
      "Implement subscribe, unsubscribe, and publish. Keep publisher code independent of concrete handlers. Show two subscriptions and demonstrate removing one without affecting the other.",
    prompts: [
      "Who owns a subscription's lifetime, and how can that owner release it?",
      "What identifies a registration if the same function is registered twice?",
      "Would a direct coordinator be clearer if these handlers never changed?",
    ],
  },
  hints: [
    {
      title: "Separate knowing an event from knowing every reaction",
      body: "The publisher can depend on one event-emission interface. Subscribers supply the behavior that reacts to the event, so the publisher does not need to import each concrete handler.",
    },
    {
      title: "A subscription is a registration, not just a function",
      body: "Store a token for each registration and return a small cleanup function that removes that token. A set of functions would collapse duplicate registrations.",
    },
    {
      title: "Specify what can change during delivery",
      body: "The Observer idea introduces an indirect control flow. A snapshot of current registrations gives a clear rule: subscription changes affect the next publish, not the current delivery loop.",
    },
  ],
  twist: {
    title: "A subscriber changes the audience",
    context:
      "During delivery, the first handler unsubscribes a later handler. Another handler throws an error. Decide what the current audience means and what the publisher must learn about failures.",
    requirements: [
      "Use the registrations present at the start of publish as the current delivery snapshot.",
      "Subscription changes affect subsequent publishes only.",
      "Continue after ordinary handler errors and return them explicitly alongside the count of successful deliveries.",
    ],
    examples: [
      {
        situation: "First handler unsubscribes Second during publish one",
        outcome: "Both receive one; only First receives publish two",
      },
      {
        situation: "One handler fails and a second succeeds",
        outcome: "The second still runs; the report contains one success and the failure",
      },
    ],
    prompts: [
      "Why is iterating the live subscription collection an ambiguous contract?",
      "Who should decide whether a reported handler failure is logged, retried, or shown to a person?",
    ],
  },
  designNotes: [
    "The reference uses Observer-style registration with callable handlers. Publishers and concrete subscribers do not depend on one another.",
    "A copy of the handlers defines a stable audience for one publish. Independent registration tokens give unsubscribe precise ownership.",
    "Listener failures are collected in a delivery report, not swallowed. The caller must handle that report; this is not a guarantee of successful notification.",
  ],
  references: {
    python: {
      filename: "references\\python\\notifications.py",
      source: python,
      notes: [
        "A closure captures one registration token. Removing an already-removed token is intentionally idempotent.",
        "The immutable report contains ordinary Exception values. Process-control exceptions such as KeyboardInterrupt are not swallowed.",
      ],
    },
    typescript: {
      filename: "references\\typescript\\notifications.ts",
      source: typescript,
      notes: [
        "A generic hub gives handlers one shared payload type without stringly typed event names.",
        "Each publish iterates a snapshot. Non-Error thrown values are normalized into explicit Error entries in the report.",
      ],
    },
  },
  alternative: {
    title: "An explicit coordinator",
    body: "If there are two fixed reactions and their order is central to the business rule, a direct coordinator may be easier to understand. Decoupling is not automatically more valuable than visible control flow.",
    sketch:
      "announceActivity(event):\n  showNotification(event)\n  recordAuditEntry(event)\n\nThe coordinator explicitly owns ordering and failure policy.\nUse subscriptions only when independent registration is useful.",
    pickWhen:
      "Choose direct calls when reactions are fixed and coordinated. Choose subscriptions when independent modules genuinely need to register and release their own reactions.",
  },
  tradeoffs: [
    {
      choice: "Subscription hub",
      upside: "Publishers stay independent of subscriber construction and lifetime.",
      cost: "Control flow is less visible; tracing reactions takes more care.",
    },
    {
      choice: "Snapshot delivery",
      upside: "Audience changes have deterministic timing.",
      cost: "A removed handler can still receive the event already in progress.",
    },
    {
      choice: "Returned failure report",
      upside: "Other handlers can run without hiding failure from the caller.",
      cost: "Callers must inspect the report; a returned result is not automatic recovery.",
    },
  ],
  review: [
    {
      id: "publisher-independent",
      text: "The publisher does not construct concrete subscribers.",
    },
    {
      id: "subscription-owner",
      text: "Each registration has its own safe unsubscribe handle.",
    },
    {
      id: "snapshot",
      text: "I defined what happens when subscriptions change during delivery.",
    },
    {
      id: "failure-report",
      text: "Handler errors are explicitly reported, not silently swallowed.",
    },
    { id: "small-scope", text: "I can explain why this is not a durable message queue." },
  ],
  explain: {
    prompt:
      "Explain subscription ownership, audience changes during delivery, and the failure policy. Then justify why indirect dispatch is useful for this scenario.",
    followups: [
      "When would direct calls be the better design?",
      "What changes if handlers become asynchronous?",
      "Why does unsubscribe not cancel a delivery that already took a snapshot?",
    ],
    sample:
      "I gave each registration its own token and cleanup handle. Publish snapshots handlers, so changes affect the next event rather than making the current loop timing-dependent. Ordinary handler errors are returned while delivery continues. This is a synchronous in-process mechanism. If the reactions were fixed and strongly ordered, an explicit coordinator could be simpler.",
  },
  coverage: {
    classic: ["Observer"],
    modern: ["Event handlers", "Explicit failure policy", "Subscription lifetime"],
  },
};
