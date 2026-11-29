import python from "../../references/python/pricing.py?raw";
import typescript from "../../references/typescript/pricing.ts?raw";
import type { Mission } from "./types";

export const pricing: Mission = {
  id: "pricing",
  number: "01",
  title: "Pricing rules",
  category: "Behavior",
  tagline: "The price changes. Your whole design shouldn't.",
  color: "mint",
  brief: {
    context:
      "A community workshop sells seats. Today it has a regular price, a percentage promotion, and a fixed-amount discount. Build only the part that calculates a quote. The person choosing a promotion should not have to change the calculation module.",
    requirements: [
      "Accept an original subtotal in nonnegative integer cents, not floating-point money.",
      "Support no discount, a whole-number percentage discount, and a fixed-cent discount.",
      "Round percentage savings down to whole cents. A discount must never make the total negative.",
      "Make the chosen pricing behavior replaceable without editing the quote calculation.",
    ],
    examples: [
      { situation: "10,000 cents, no discount", outcome: "10,000 cents" },
      { situation: "10,000 cents, 10 percent off", outcome: "9,000 cents" },
      { situation: "10,000 cents, 1,500 cents off", outcome: "8,500 cents" },
    ],
    constraints: [
      "No cart database, payment gateway, user interface, or promotion-management system.",
      "Reject invalid amounts and percentages explicitly. Zero is a valid amount, not an error fallback.",
      "Begin with the smallest interface that represents the variation. Classes are a choice, not a requirement.",
    ],
  },
  attempt: {
    deliverable:
      "Sketch who owns the calculation and who owns a pricing rule. Implement a small callable interface or object interface, then demonstrate the three examples in your editor.",
    prompts: [
      "Which behavior varies, and which money rules should remain true for every behavior?",
      "Does the calculation need to know why a particular discount was selected?",
      "What does a caller have to know to add a new rule without editing existing rules?",
    ],
  },
  hints: [
    {
      title: "Find the moving part",
      body: "The workshop's pricing behavior changes more often than the steps for requesting a quote. Give that behavior a small interface of its own. Do not start with a hierarchy of customer types.",
    },
    {
      title: "Write the contract before the shape",
      body: "A rule can consume integer cents and return integer cents. The quote module can enforce shared invariants while treating the selected rule as a dependency.",
    },
    {
      title: "A function can be a strategy",
      body: "The Strategy idea is interchangeable behavior. In Python and TypeScript, a first-class function already satisfies that role. A function that captures a percentage can create a configured rule without a class.",
    },
  ],
  twist: {
    title: "The discounts now stack",
    context:
      "The workshop adds ordered promotions and a minimum payable price. A coupon followed by a percentage discount is not equivalent to the reverse order. Add both requirements without teaching every individual rule about the whole pipeline.",
    requirements: [
      "Accept an ordered list of rules and apply them in exactly the caller's order.",
      "Apply the minimum payable price once, after all discounts; it cannot exceed the original subtotal.",
      "Reject a rule result that violates the integer-cent contract instead of treating it as zero.",
    ],
    examples: [
      {
        situation: "10,000 cents; subtract 1,000, then 10 percent off",
        outcome: "8,100 cents",
      },
      {
        situation: "10,000 cents; 10 percent off, then subtract 1,000",
        outcome: "8,000 cents",
      },
      {
        situation: "1,000 cents; subtract 300, then 10 percent off; minimum 700",
        outcome: "700 cents, not 630",
      },
    ],
    prompts: [
      "Where does ordering belong: in each rule, or in one orchestration function?",
      "Which module owns the minimum, and why should an individual discount not enforce it?",
    ],
  },
  designNotes: [
    "The reference uses the Strategy idea through functions. It does not need a Strategy base class to make behavior replaceable.",
    "The quote module owns ordering and shared money invariants. Each rule owns one calculation. The minimum is applied only once.",
    "The pipeline was introduced because stacking became a requirement, not because every pricing problem needs a pipeline framework.",
  ],
  references: {
    python: {
      filename: "references\\python\\pricing.py",
      source: python,
      notes: [
        "Callable describes the rule interface. Closures capture configuration without creating a class for every discount.",
        "Integer division rounds savings down. Python's integer arithmetic keeps the percentage calculation exact.",
      ],
    },
    typescript: {
      filename: "references\\typescript\\pricing.ts",
      source: typescript,
      notes: [
        "A function type is the behavior interface. reduce makes the caller's rule order explicit.",
        "bigint is used for intermediate percentage arithmetic; public values remain safe integer cents.",
      ],
    },
  },
  alternative: {
    title: "A policy object with meaningful identity",
    body: "An object can be a better fit when a policy also owns a description, eligibility logic, or related configuration. The reason is cohesive behavior and data, not a belief that functions are less object-oriented.",
    sketch:
      "PricingPolicy\n  apply(cents) -> cents\n  describe() -> text\n\nQuote receives a sequence of PricingPolicy values.\nEach policy owns its configuration; Quote owns order and minimum.",
    pickWhen:
      "Choose objects when several related operations genuinely belong to the same policy. Keep functions when one replaceable calculation is all the caller needs.",
  },
  tradeoffs: [
    {
      choice: "Function rules",
      upside: "Tiny interface, easy substitution, straightforward local examples.",
      cost: "Metadata and multiple related operations need an additional model.",
    },
    {
      choice: "Policy objects",
      upside: "Configuration and related behavior can stay together.",
      cost: "More types and ceremony if each object only wraps one calculation.",
    },
    {
      choice: "Ordered composition",
      upside: "New combinations do not require new subclasses.",
      cost: "Ordering and rounding become explicit parts of the contract.",
    },
  ],
  review: [
    {
      id: "separate-policy",
      text: "I can replace a rule without editing quote calculation.",
    },
    {
      id: "integer-money",
      text: "I defined integer-cent arithmetic and invalid-input behavior.",
    },
    {
      id: "policy-order",
      text: "My two stacking examples produce different, correct totals.",
    },
    { id: "minimum", text: "The minimum belongs to orchestration and is applied once." },
    {
      id: "justify-shape",
      text: "I can justify a function or object without naming a pattern first.",
    },
  ],
  explain: {
    prompt:
      "Explain your design in two minutes. Identify the variation, the invariant owner, and the change you made when discounts began to stack.",
    followups: [
      "What would make you replace callable rules with policy objects?",
      "How would you prevent a third-party rule from breaking the money contract?",
      "What behavior would change if the minimum were applied after every rule?",
    ],
    sample:
      "I separated the replaceable calculation from quote orchestration. Callable rules were enough because each rule had one operation. When stacking arrived, I added ordered composition and kept the minimum in quote, so existing rules did not change. I would use policy objects if eligibility and descriptions became cohesive parts of each policy. Neither shape is universally better.",
  },
  coverage: {
    classic: ["Strategy"],
    modern: ["First-class functions", "Function composition", "Invariant ownership"],
  },
};
