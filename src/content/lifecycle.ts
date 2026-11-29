import python from "../../references/python/lifecycle.py?raw";
import typescript from "../../references/typescript/lifecycle.ts?raw";
import type { Mission } from "./types";

export const lifecycle: Mission = {
  id: "lifecycle",
  number: "03",
  title: "Order lifecycle",
  category: "State",
  tagline: "An order is not five unrelated boolean flags.",
  color: "blue",
  brief: {
    context:
      "An order starts as a draft. It can be paid and then shipped, or cancelled before payment. Several callers need to request these actions. Model the lifecycle so each caller does not have to reinvent which actions are legal.",
    requirements: [
      "Support draft, paid, shipped, and cancelled states.",
      "Allow draft to become paid or cancelled, and paid to become shipped.",
      "Reject every unspecified transition, including cancellation after shipment.",
      "An unsuccessful action must leave the order unchanged.",
    ],
    examples: [
      { situation: "draft + pay", outcome: "paid" },
      { situation: "paid + ship", outcome: "shipped" },
      { situation: "shipped + cancel", outcome: "An explicit illegal-transition error" },
    ],
    constraints: [
      "Model lifecycle decisions, not payment processing, stock, shipping integrations, or persistence.",
      "Keep order identity stable across transitions.",
      "Use one authority for legal transitions. A user interface hiding a button is not that authority.",
    ],
  },
  attempt: {
    deliverable:
      "Draw the valid transitions, then implement the action interface. Demonstrate a valid path and a rejected action. Decide whether your model mutates an order or returns a new value, and explain the consequences.",
    prompts: [
      "Which combinations would become possible if you used paid, shipped, and cancelled booleans?",
      "Where is the single source of truth for legal transitions?",
      "Is each state's behavior complex enough to justify its own object?",
    ],
  },
  hints: [
    {
      title: "Write the state graph first",
      body: "List allowed state-and-event pairs. Everything else should be rejected. This is easier to reason about than scattered conditionals across payment and shipping callers.",
    },
    {
      title: "A transition can be a pure decision",
      body: "A function can consume the current state and an event, then return a new order or reject the request. Pure decisions are easy to examine without infrastructure.",
    },
    {
      title: "Match the representation to the behavior",
      body: "A small transition table is enough for simple state changes. The State pattern's separate objects become useful when states own substantial distinct behavior. Tagged data can model state-specific fields without a subclass hierarchy.",
    },
  ],
  twist: {
    title: "Refunds are not cancellations",
    context:
      "A paid order can now be refunded before shipment. A refunded order is terminal. Do not relabel it as cancelled: the business wants those outcomes to mean different things.",
    requirements: [
      "Add a refund event from paid to a new refunded state.",
      "Reject refunds from draft, shipped, cancelled, or already refunded.",
      "Keep the original order value available for inspection when using an immutable model.",
    ],
    examples: [
      { situation: "paid + refund", outcome: "refunded; the input value remains paid" },
      { situation: "shipped + refund", outcome: "An illegal-transition error" },
    ],
    prompts: [
      "Did the new rule require edits to several callers, or one lifecycle authority?",
      "If shipped orders gain tracking data, can your data model require that field only in the shipped state?",
    ],
  },
  designNotes: [
    "The reference keeps legal transitions in one table and returns a new order value. Rejection happens before any state is changed.",
    "Literal state types prevent misspelled states in typed code; they do not by themselves validate arbitrary external data.",
    "When states require different fields, discriminated unions or separate immutable data variants can encode those differences. This example keeps only identity and lifecycle state.",
  ],
  references: {
    python: {
      filename: "references\\python\\lifecycle.py",
      source: python,
      notes: [
        "A frozen dataclass preserves the input order. replace creates the next value without losing identity.",
        "Literal annotations document state and event vocabulary; the transition function enforces legal paths at runtime.",
      ],
    },
    typescript: {
      filename: "references\\typescript\\lifecycle.ts",
      source: typescript,
      notes: [
        "Union types define the vocabulary. A typed table makes the allowed graph easy to review.",
        "readonly fields and a new object avoid mutating the caller's order. External request parsing would still need validation.",
      ],
    },
  },
  alternative: {
    title: "Separate state objects",
    body: "A state object can own meaningful state-specific behavior, rather than only the next state's name. It is useful when the transition table would otherwise fill with complex branching or unrelated operations.",
    sketch:
      "Order delegates an event to its current State.\n\nPaidState:\n  ship(order) -> ShippedState\n  refund(order) -> RefundedState\n\nShippedState:\n  cancel(order) -> explicit rejection\n\nKeep lifecycle authority together; do not duplicate it in every caller.",
    pickWhen:
      "Choose separate state objects for substantial state-specific behavior. Prefer a table or pure function when the problem is mostly a small graph of valid transitions.",
  },
  tradeoffs: [
    {
      choice: "Transition table",
      upside: "The complete legal graph is visible in one place.",
      cost: "Complex state-specific behavior may outgrow a simple lookup.",
    },
    {
      choice: "State objects",
      upside: "Behavior for a state can stay cohesive.",
      cost: "More types and indirection for a lifecycle that only changes labels.",
    },
    {
      choice: "Immutable order values",
      upside:
        "Rejected actions cannot partially mutate the input; previous values remain inspectable.",
      cost: "Callers must use the returned value rather than assume in-place change.",
    },
  ],
  review: [
    { id: "state-graph", text: "I can draw every allowed transition." },
    {
      id: "one-authority",
      text: "Legal transitions have one authority, not scattered caller checks.",
    },
    { id: "reject-invalid", text: "Unspecified actions are explicitly rejected." },
    {
      id: "no-partial-change",
      text: "A rejected action cannot leave a partially changed order.",
    },
    {
      id: "model-choice",
      text: "I can defend a table, tagged data, or state objects for this problem.",
    },
  ],
  explain: {
    prompt:
      "Walk an interviewer through a valid order path, one rejected action, and how the refund requirement changed your model.",
    followups: [
      "Why are multiple lifecycle booleans risky here?",
      "When would you move behavior from a table into state objects?",
      "How would you model tracking data that exists only after shipment?",
    ],
    sample:
      "I modeled a single lifecycle state and one transition authority instead of independent flags. A transition returns a new order, so invalid requests cannot partially mutate it. Refund added a state and one legal edge without changing callers. A table fits this small graph; separate state objects would become useful if each state gained substantial behavior.",
  },
  coverage: {
    classic: ["State"],
    modern: ["State machines", "Immutable values", "Type-driven modeling"],
  },
};
