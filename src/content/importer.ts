import python from "../../references/python/importer.py?raw";
import typescript from "../../references/typescript/importer.ts?raw";
import type { Mission } from "./types";

export const importer: Mission = {
  id: "importer",
  number: "02",
  title: "Multi-provider importer",
  category: "Contracts",
  tagline: "Different shapes outside. One clear contract inside.",
  color: "sand",
  brief: {
    context:
      "A reconciliation tool currently reads payments from the fictional CedarPay provider. CedarPay returns transaction_id, total_cents, and currency. Your application needs one stable payment shape: an identifier, integer cents, and an explicit currency. These examples support United States dollars (USD) only.",
    requirements: [
      "Translate CedarPay records into the application's payment representation.",
      "Keep provider-specific field names out of the reconciliation logic.",
      "Require a nonempty identifier, nonnegative integer cents, and the supported currency.",
      "Reject missing or invalid values explicitly; never manufacture a zero-valued payment.",
    ],
    examples: [
      {
        situation: 'CedarPay: transaction_id="c1", total_cents=1299, currency="USD"',
        outcome: 'Payment: identifier "c1", 1,299 cents, currency "USD"',
      },
      {
        situation: "CedarPay: a negative total or a missing identifier",
        outcome: "An explicit validation error; no payment is produced",
      },
    ],
    constraints: [
      "Use local records, not network requests or vendor libraries.",
      "Do not add currency conversion, accounting rules, or a batch-processing platform.",
      "Provider data is untrusted at the seam. A type annotation alone does not validate it.",
    ],
  },
  attempt: {
    deliverable:
      "Define the application-owned payment representation and a translation interface. Implement the CedarPay translation and show reconciliation consuming only the normalized shape.",
    prompts: [
      "Which module should own the payment contract: the provider or your application?",
      "Where should provider-specific parsing and validation stop?",
      "Can you substitute a translator in a local example without creating a provider connection?",
    ],
  },
  hints: [
    {
      title: "Protect the consumer's vocabulary",
      body: "The reconciliation code should ask for payment data in its own terms. If it branches on transaction_id versus reference, the provider schema has leaked too far.",
    },
    {
      title: "Separate translation from selection",
      body: "One operation can translate one payload into one Payment. The caller can select that operation. A translator does not need to discover which provider produced every possible record.",
    },
    {
      title: "An adapter can be callable",
      body: "The Adapter idea is translating one interface into another. A callable translator satisfies it. A provider object becomes useful when configuration or several related operations must travel together.",
    },
  ],
  twist: {
    title: "A second provider speaks decimal strings",
    context:
      'The fictional RiverPay provider sends reference, amount, and currency. Its amount is text such as "12.30". Add support without changing the reconciliation contract, and make the failure policy clear when incoming data is malformed.',
    requirements: [
      "Translate RiverPay's two-decimal-place text into exact integer cents.",
      "Reject negative amounts, more than two decimal places, and unsupported currencies.",
      "Let callers inject a translator; reconciliation must not gain provider-specific branches.",
    ],
    examples: [
      {
        situation: 'RiverPay: reference="r1", amount="12.30", currency="USD"',
        outcome: 'The same Payment contract: "r1", 1,230 cents, "USD"',
      },
      {
        situation: 'RiverPay: amount="12.345" or amount="-1.00"',
        outcome: "A validation error, not rounding or an empty result",
      },
    ],
    prompts: [
      "Why is parsing a decimal string through binary floating-point risky here?",
      "Would a batch importer want exceptions or explicit per-record results?",
    ],
  },
  designNotes: [
    "The application owns the Payment contract. Provider translators absorb schema differences at a narrow seam.",
    "The reference treats translation as an injected callable. No inheritance hierarchy is necessary for a single parse operation.",
    "The example rejects unsupported currencies rather than pretending to perform conversion. The common shape means the same thing for both providers.",
  ],
  references: {
    python: {
      filename: "references\\python\\importer.py",
      source: python,
      notes: [
        "A frozen dataclass represents normalized payment data. Callable describes the translator interface.",
        "Decimal digits become integer cents directly. Validation rejects booleans as money even though bool is a subclass of int.",
      ],
    },
    typescript: {
      filename: "references\\typescript\\importer.ts",
      source: typescript,
      notes: [
        "The external payload begins as unknown. Guards establish the contract before a typed Payment is returned.",
        "A function type supplies structural compatibility; no implements declaration is required. Both examples support United States dollars (USD) only.",
      ],
    },
  },
  alternative: {
    title: "Explicit results for a batch import",
    body: "Exceptions are a clear small-program contract. If a batch must retain every rejected row and continue, an explicit success-or-failure result may make that workflow easier to express. Changing the error interface should be deliberate, not a silent fallback.",
    sketch:
      "ImportResult =\n  Accepted(payment)\n  | Rejected(source_record, reason)\n\nFor each record:\n  collect accepted payments\n  collect rejected records for review\n\nNever represent rejection as Payment(amount = 0).",
    pickWhen:
      "Choose explicit results when failure is an expected per-record outcome that callers must aggregate. Keep exceptions when the caller can stop or handle failure at one clear point.",
  },
  tradeoffs: [
    {
      choice: "Callable adapter",
      upside: "Small interface, easy substitution, no connection required.",
      cost: "Related stateful provider operations may eventually need a richer object.",
    },
    {
      choice: "Validate at entry",
      upside: "The consumer can trust one application-owned representation.",
      cost: "The translator must document accepted formats precisely.",
    },
    {
      choice: "Explicit failure results",
      upside: "Batch callers can retain rejected records and reasons.",
      cost: "Every caller must handle both variants; complexity is not eliminated.",
    },
  ],
  review: [
    { id: "own-contract", text: "The application owns one payment contract." },
    { id: "no-leak", text: "Reconciliation does not branch on provider field names." },
    { id: "exact-money", text: "Decimal parsing produces exact integer cents." },
    {
      id: "explicit-error",
      text: "Malformed records fail visibly without fabricated defaults.",
    },
    {
      id: "substitute",
      text: "I can add a translator without changing the consuming calculation.",
    },
  ],
  explain: {
    prompt:
      "Explain how your design absorbs a third provider. Identify the contract owner, the validation seam, and your failure policy.",
    followups: [
      "What would justify replacing a callable translator with a provider object?",
      "How would your failure interface change for a million-row batch?",
      "Which validation belongs in the adapter, and which business rules belong elsewhere?",
    ],
    sample:
      "I defined Payment in the application's vocabulary and injected a translator for each external schema. The translator validates and converts data before the consumer sees it. Adding RiverPay changed only its adapter and the caller's selection, not reconciliation. This small example raises on malformed data; a batch workflow could instead return an explicit rejected-record variant.",
  },
  coverage: {
    classic: ["Adapter"],
    modern: ["Structural typing", "Dependency injection", "Validation at seams"],
  },
};
