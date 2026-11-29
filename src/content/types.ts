export const stages = [
  { id: "problem", label: "The problem", short: "Understand" },
  { id: "attempt", label: "Your attempt", short: "Design" },
  { id: "twist", label: "The twist", short: "Adapt" },
  { id: "compare", label: "Compare designs", short: "Compare" },
  { id: "explain", label: "Make your case", short: "Explain" },
] as const;

export type StageId = (typeof stages)[number]["id"];
export type Language = "python" | "typescript";

export interface BehaviorExample {
  situation: string;
  outcome: string;
}

export interface CodeReference {
  filename: string;
  source: string;
  notes: readonly string[];
}

export interface Mission {
  id: string;
  number: string;
  title: string;
  category: string;
  tagline: string;
  color: "mint" | "sand" | "blue" | "rose" | "lavender" | "peach";
  brief: {
    context: string;
    requirements: readonly string[];
    examples: readonly BehaviorExample[];
    constraints: readonly string[];
  };
  attempt: {
    deliverable: string;
    prompts: readonly string[];
  };
  hints: readonly { title: string; body: string }[];
  twist: {
    title: string;
    context: string;
    requirements: readonly string[];
    examples: readonly BehaviorExample[];
    prompts: readonly string[];
  };
  designNotes: readonly string[];
  references: Record<Language, CodeReference>;
  alternative: {
    title: string;
    body: string;
    sketch: string;
    pickWhen: string;
  };
  tradeoffs: readonly { choice: string; upside: string; cost: string }[];
  review: readonly { id: string; text: string }[];
  explain: {
    prompt: string;
    followups: readonly string[];
    sample: string;
  };
  coverage: {
    classic: readonly string[];
    modern: readonly string[];
  };
}
