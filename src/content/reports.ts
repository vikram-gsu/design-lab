import python from "../../references/python/reports.py?raw";
import typescript from "../../references/typescript/reports.ts?raw";
import type { Mission } from "./types";

export const reports: Mission = {
  id: "reports",
  number: "06",
  title: "Configurable report exporter",
  category: "Composition",
  tagline: "Add a format, not a family tree.",
  color: "peach",
  brief: {
    context:
      "An internal tool produces a report with a title and named rows of integer cents. A configuration value chooses plain text or JSON. The formatted output might go to a file, a console, or a local example collector, but formatting must not decide where it is written.",
    requirements: [
      "Use one report data representation for both output formats.",
      "Select a renderer from a format value and reject unsupported formats.",
      "Make rendering deterministic and free of output side effects.",
      "Write through a caller-supplied operation only when export is explicitly requested.",
    ],
    examples: [
      {
        situation: 'Title "Sales", row North=1200, plain text',
        outcome: "Sales\nNorth: 1200",
      },
      {
        situation: "The same report, JSON",
        outcome: "Structured title and rows; the same logical data",
      },
      {
        situation: "Render without exporting",
        outcome: "A string is returned; the writer has not been called",
      },
    ],
    constraints: [
      "Do not connect to a real file system, remote storage, or reporting platform in the reference.",
      "Treat Report as already validated domain data; selecting a format is a separate configuration concern.",
      "A small explicit format switch is allowed. Do not invent a plugin system without a requirement for one.",
    ],
  },
  attempt: {
    deliverable:
      "Define the report data, the renderer interface, and the output operation. Implement both formats and show that rendering alone performs no writes.",
    prompts: [
      "Which decisions vary independently: data shape, formatting, or destination?",
      "Where should configuration become a concrete renderer?",
      "Can the formatting logic be understood without knowing how files or consoles work?",
    ],
  },
  hints: [
    {
      title: "Separate deciding from doing",
      body: "Formatting can be a pure transformation from Report to text. Writing is a side effect. Keeping them separate makes the important calculation usable without infrastructure.",
    },
    {
      title: "A creator can return behavior",
      body: "A small function can select and return a renderer. Creating the right behavior does not automatically require an abstract factory hierarchy.",
    },
    {
      title: "Wrap the shared interface",
      body: "A renderer consumes Report and returns text. A function can accept a renderer and return another renderer that adds a footer. That is the Decorator idea expressed with function composition.",
    },
  ],
  twist: {
    title: "Optional labels without subclass combinations",
    context:
      'Plain-text reports can now include a configurable footer such as "Internal", independently of their destination. Another label may be composed later; do not create a new renderer class for every combination. Structured JSON output must remain parseable and should not receive a raw text footer.',
    requirements: [
      "Wrap an existing text renderer to add a footer without changing its code.",
      "Keep wrapper ordering explicit when more than one transformation is composed.",
      "Retain the distinction between rendering and output: only explicit export writes.",
    ],
    examples: [
      {
        situation: 'Plain text renderer wrapped with footer "Internal"',
        outcome: "Sales\nNorth: 1200\nInternal",
      },
      {
        situation: "Export through an in-memory collector",
        outcome: "The collector receives the final text exactly once",
      },
    ],
    prompts: [
      "How many types would format-by-footer-by-destination inheritance create?",
      "Does appending a footer preserve valid JSON, and what should that mean for the output contract?",
    ],
  },
  designNotes: [
    "A factory function translates a configuration value into a renderer. A renderer-to-renderer wrapper implements the Decorator idea without subclass combinations.",
    "Rendering is the pure core. exportReport is the small imperative shell that invokes the supplied writer. Output failures propagate instead of being disguised as success.",
    "The generic footer wrapper produces labeled text, not necessarily valid JSON. If the output must remain parseable JSON, represent metadata in the report schema or use a structured format-specific transformation instead.",
  ],
  references: {
    python: {
      filename: "references\\python\\reports.py",
      source: python,
      notes: [
        "Dataclasses model report data; renderer and writer dependencies are callables.",
        "The footer is a higher-order function. JSON rendering uses the standard library, and no real destination is constructed.",
      ],
    },
    typescript: {
      filename: "references\\typescript\\reports.ts",
      source: typescript,
      notes: [
        "A function type is shared by original and wrapped renderers. Composition does not change the caller's interface.",
        "The explicit format switch is intentionally small. An unknown configuration raises an error rather than silently selecting plain text.",
      ],
    },
  },
  alternative: {
    title: "A registry when extension really is dynamic",
    body: "If independent modules must register formats at runtime, a registry can replace the fixed selector. That changes who owns extension and configuration validation. It is not automatically better for two known formats.",
    sketch:
      'renderers = {\n  "text": textRenderer,\n  "json": jsonRenderer\n}\n\nregister(name, renderer) rejects duplicate names.\nselect(name) either returns a renderer or reports an unknown format.\nDestination selection remains separate.',
    pickWhen:
      "Choose a registry when independently supplied formats are a real requirement. Keep a direct creator function for a small, application-owned vocabulary.",
  },
  tradeoffs: [
    {
      choice: "Factory function",
      upside: "Configuration becomes behavior in one obvious place.",
      cost: "Adding an application-owned format edits the selector, which may be acceptable.",
    },
    {
      choice: "Function decorators",
      upside: "Features compose without a class for every combination.",
      cost: "Order and output-format invariants must still be respected.",
    },
    {
      choice: "Pure core, imperative shell",
      upside: "Formatting can be reasoned about without output infrastructure.",
      cost: "Callers must explicitly provide and handle the output operation.",
    },
  ],
  review: [
    {
      id: "separate-choices",
      text: "Data, formatting, and destination do not vary as one tangled decision.",
    },
    { id: "pure-render", text: "Rendering alone performs no writes." },
    { id: "unknown-format", text: "An unsupported format is an explicit error." },
    {
      id: "composable-label",
      text: "A footer composes with the renderer interface, with clear format consequences.",
    },
    {
      id: "explicit-write",
      text: "Only export invokes the supplied writer, and failures remain visible.",
    },
  ],
  explain: {
    prompt:
      "Explain which decisions your design separates. Show how a new format and a new output destination affect different places, then discuss the footer's output contract.",
    followups: [
      "Why not create an abstract factory hierarchy for this problem?",
      "When does a registry earn its extra interface?",
      "How would you add metadata while preserving valid JSON?",
    ],
    sample:
      "I separated report data, rendering, and writing. A small creator chooses a pure renderer from configuration, and a wrapper adds labels through the same interface. Export alone invokes the injected writer. A generic footer is labeled text, not necessarily valid JSON, so structured metadata would belong in the schema if parseability mattered. A registry is useful only if formats must register independently.",
  },
  coverage: {
    classic: ["Factory functions", "Decorator"],
    modern: ["Higher-order functions", "Pure core, imperative shell", "Composition"],
  },
};
