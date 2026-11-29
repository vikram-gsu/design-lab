import python from "../../references/python/history.py?raw";
import typescript from "../../references/typescript/history.ts?raw";
import type { Mission } from "./types";

export const history: Mission = {
  id: "history",
  number: "05",
  title: "Undoable editor",
  category: "History",
  tagline: "A new action can change the future. Literally.",
  color: "lavender",
  brief: {
    context:
      "Build the small text-history module behind a note editor. It supports appending text, replacing the first occurrence of existing text, and undoing a successful change. Design the behavior, not an actual editor interface.",
    requirements: [
      "Represent append and replace as explicit actions with the data each action needs.",
      "Return the current text after a successful action.",
      "Undo restores the previous text. An empty history produces an explicit error.",
      "Replace needs nonempty search text that exists; a failed action leaves text and history unchanged.",
    ],
    examples: [
      { situation: 'Start "a", append "b"', outcome: '"ab"' },
      { situation: 'Replace "b" with "B", then undo', outcome: '"aB", then "ab"' },
      {
        situation: "Replace text that does not exist",
        outcome: "An error with no state change",
      },
    ],
    constraints: [
      "No text cursor, selection, files, collaborative editing, or graphical interface.",
      "Text values are immutable. Decide how much history data to retain.",
      "Do not assume arbitrary external side effects can be undone like a string change.",
    ],
  },
  attempt: {
    deliverable:
      "Separate the action data, the calculation of the next text, and history bookkeeping. Implement the two actions and undo, then demonstrate that a rejected replace does not create a history entry.",
    prompts: [
      "Does an action need an object with methods, or can it be data interpreted by one module?",
      "Is it simpler here to store previous states or inverse operations?",
      "At what point is it safe to commit a change to history?",
    ],
  },
  hints: [
    {
      title: "Make actions concrete",
      body: "Append needs text. Replace needs search text and replacement text. Explicit action variants make those different requirements visible instead of passing a loose collection of optional arguments.",
    },
    {
      title: "Calculate before committing",
      body: "First calculate or validate the next text. Only after success should you store the previous state. Otherwise a failed action can corrupt the history it never should have changed.",
    },
    {
      title: "Commands do not have to be behavior objects",
      body: "The Command idea makes an action explicit. Data variants plus an interpreter are another implementation. Immutable string snapshots make this example's undo easy; reversible command objects have a different memory and complexity trade-off.",
    },
  ],
  twist: {
    title: "Redo meets a branching timeline",
    context:
      "Add redo. After undoing, a successful new change must discard the old future. But a failed action must not discard that future, because no new timeline was created.",
    requirements: [
      "Redo restores the next previously undone value or explicitly reports that none exists.",
      "A new successful text change clears redo history.",
      "A failed action preserves both past and future. An action that makes no text change need not create a new history entry.",
    ],
    examples: [
      {
        situation: '"a" -> "ab" -> "abc"; undo; append "!"',
        outcome: '"ab!"; redo now fails because the old future was replaced',
      },
      {
        situation: '"a" -> "ab"; undo; attempt an invalid replace; redo',
        outcome: 'The replace fails, but redo still restores "ab"',
      },
    ],
    prompts: [
      "What is the difference between receiving an action and committing a successful state change?",
      "How would the design change if the text document were very large?",
    ],
  },
  designNotes: [
    "The reference implements the Command idea as data: a tagged union in TypeScript and immutable dataclass variants in Python.",
    "Two stacks store immutable text snapshots. No inverse operation is needed, and the prior value is exact.",
    "New text is calculated before history changes. Only a genuine successful change clears the future, preserving redo after a failure.",
  ],
  references: {
    python: {
      filename: "references\\python\\history.py",
      source: python,
      notes: [
        "Frozen dataclasses describe actions. Pattern matching interprets each action's required fields.",
        "Immutable string snapshots avoid aliasing mutable document state, while making the memory trade-off visible.",
      ],
    },
    typescript: {
      filename: "references\\typescript\\history.ts",
      source: typescript,
      notes: [
        "A discriminated union makes action-specific data explicit without optional-field bags.",
        "The result is calculated before the stacks change. A missing undo or redo state is reported explicitly.",
      ],
    },
  },
  alternative: {
    title: "Reversible command objects",
    body: "Each command can carry enough information to perform and reverse an action. This may store less data than a full snapshot, but each operation must correctly capture what reversal requires.",
    sketch:
      "Command\n  execute(document)\n  undo(document)\n\nReplaceCommand remembers the original segment and position.\nHistory stores executed commands, not whole document snapshots.\nA new successful command still clears the redo branch.",
    pickWhen:
      "Choose reversible commands when operations have compact, reliable inverses and snapshots are too expensive. Prefer snapshots when the state is small and exact restoration is more valuable than clever inverses.",
  },
  tradeoffs: [
    {
      choice: "Actions as data",
      upside: "Action requirements are visible and easy to inspect.",
      cost: "An interpreter must be extended when the action vocabulary grows.",
    },
    {
      choice: "Snapshot history",
      upside: "Undo is exact and independent of each operation's inverse.",
      cost: "Large documents can make retained snapshots expensive.",
    },
    {
      choice: "Reversible commands",
      upside: "Some operations need only a small amount of undo data.",
      cost: "Correct inverse behavior can be subtle, especially with external effects.",
    },
  ],
  review: [
    { id: "action-model", text: "Each action carries exactly the data it needs." },
    {
      id: "atomic-edit",
      text: "I calculate or validate the next text before changing history.",
    },
    { id: "undo-redo", text: "Undo and redo restore the expected text values." },
    {
      id: "branch",
      text: "A successful new edit clears redo; a failed edit preserves it.",
    },
    { id: "memory-choice", text: "I can explain snapshots versus reversible commands." },
  ],
  explain: {
    prompt:
      "Walk through undo, redo, and a new edit after undo. Explain why a failed action must not create or remove a history entry.",
    followups: [
      "What data must a reversible replace command remember?",
      "What changes if your document becomes hundreds of megabytes?",
      "Why can sending an email not be treated as a reversible string operation?",
    ],
    sample:
      "I represented actions as explicit data and calculated the next text before committing history. Two stacks of immutable strings make restoration exact. A successful new change clears the future, but a rejected action changes neither stack. Snapshots fit this small state; a large document might justify compact reversible commands or a persistent data structure.",
  },
  coverage: {
    classic: ["Command", "Snapshot-based history"],
    modern: ["Actions as data", "Discriminated unions", "Immutable state changes"],
  },
};
