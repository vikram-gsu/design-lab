import { missions } from "../content";
import { stages, type Language, type Mission, type StageId } from "../content/types";
import type { MissionProgress, Progress } from "../progress";
import { missionHref } from "../route";
import { escapeText, examples, icon, textList } from "./shared";

function problem(mission: Mission): string {
  return `<div class="stage-heading"><p class="eyebrow">01 / UNDERSTAND</p><h2 id="stage-title">The brief</h2></div>
    <p class="lesson-lead">${escapeText(mission.brief.context)}</p>
    <h3>What it needs to do</h3>${textList(mission.brief.requirements, "requirement-list")}
    <h3>Make the behavior concrete</h3>${examples(mission.brief.examples)}
    <aside class="callout"><span class="callout-icon">${icon("code")}</span><div><h3>Keep the problem small</h3>${textList(mission.brief.constraints)}</div></aside>
    <p class="reflection-line">Before coding, name what changes and what must stay true.</p>`;
}

function attempt(mission: Mission): string {
  return `<div class="stage-heading"><p class="eyebrow">02 / DESIGN</p><h2 id="stage-title">Your first move</h2></div>
    <p class="lesson-lead">${escapeText(mission.attempt.deliverable)}</p>
    <div class="editor-task">${icon("code")}<div><strong>Take this part to your editor.</strong><p>A sketch, a small module, and a few concrete examples are enough. No full application required. Use one language per attempt.</p></div></div>
    <h3>Decisions worth making</h3>${textList(mission.attempt.prompts, "prompt-list")}
    <section class="hints-section" aria-labelledby="hints-title"><div class="subsection-heading"><h3 id="hints-title">Need a nudge?</h3><span>Open only what helps.</span></div>
    ${mission.hints.map((hint, index) => `<details class="hint"><summary><span class="hint-index">Hint ${index + 1}</span><strong>${escapeText(hint.title)}</strong>${icon("plus")}</summary><p>${escapeText(hint.body)}</p></details>`).join("")}</section>`;
}

function twist(mission: Mission): string {
  return `<div class="stage-heading"><p class="eyebrow twist-eyebrow">${icon("spark")}03 / A REQUIREMENT CHANGES</p><h2 id="stage-title">${escapeText(mission.twist.title)}</h2></div>
    <p class="lesson-lead">${escapeText(mission.twist.context)}</p>
    <h3>The new rules</h3>${textList(mission.twist.requirements, "requirement-list")}
    <h3>Now try these</h3>${examples(mission.twist.examples)}
    <aside class="callout callout--warm"><span class="callout-icon">${icon("branch")}</span><div><h3>Notice the cost of the change</h3>${textList(mission.twist.prompts)}</div></aside>
    <p class="reflection-line">Change your design before comparing. Which edits felt local, and which spread?</p>`;
}

function compare(mission: Mission, language: Language): string {
  const reference = mission.references[language];
  const command =
    language === "python"
      ? "python -m unittest discover -s references\\python"
      : "npm run test:references";
  return `<div class="stage-heading"><p class="eyebrow">04 / COMPARE</p><h2 id="stage-title">One answer. Not the answer.</h2></div>
    <p class="lesson-lead">Compare responsibilities and trade-offs, not just class names. A different solution can be equally valid if its behavior and reasoning hold up.</p>
    <div class="technique-tags">${[...mission.coverage.classic, ...mission.coverage.modern].map((name) => `<span>${escapeText(name)}</span>`).join("")}</div>
    <h3>Why this design has this shape</h3>${textList(mission.designNotes)}
    <section class="reference-section" aria-labelledby="reference-title">
      <div class="subsection-heading"><h3 id="reference-title">The reference implementation</h3><div class="language-switch" role="group" aria-label="Reference language"><button type="button" data-language="python" aria-pressed="${language === "python"}">Python</button><button type="button" data-language="typescript" aria-pressed="${language === "typescript"}">TypeScript</button></div></div>
      <p class="reference-intro">The same design intent, written naturally for each language. Nothing runs in this page.</p>
      <div class="code-frame"><div class="code-toolbar"><span class="code-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="code-filename">${escapeText(reference.filename.split("\\").at(-1) ?? reference.filename)}</span><button type="button" class="copy-button" data-action="copy">${icon("copy")}Copy code</button></div><pre tabindex="0" aria-label="${language === "python" ? "Python" : "TypeScript"} reference source"><code id="reference-source">${escapeText(reference.source)}</code></pre></div>
      ${textList(reference.notes, "annotation-list")}
      <details class="run-reference"><summary>Use the provided reference examples locally ${icon("chevron")}</summary><p>From this project's folder, the command below exercises the supplied reference programs. It does not evaluate your own design.</p><code>${escapeText(command)}</code><p class="small-muted">Source file: ${escapeText(reference.filename)}</p></details>
    </section>
    <details class="alternative"><summary><span><span class="eyebrow">ANOTHER DEFENSIBLE DESIGN</span><strong>${escapeText(mission.alternative.title)}</strong></span>${icon("plus")}</summary><div class="alternative-body"><p>${escapeText(mission.alternative.body)}</p><pre><code>${escapeText(mission.alternative.sketch)}</code></pre><p class="alternative-choice">${escapeText(mission.alternative.pickWhen)}</p></div></details>
    <h3>Trade-offs to defend</h3><div class="table-scroll"><table class="tradeoff-table"><thead><tr><th scope="col">Choice</th><th scope="col">What you gain</th><th scope="col">What it costs</th></tr></thead><tbody>${mission.tradeoffs.map((item) => `<tr><th scope="row">${escapeText(item.choice)}</th><td>${escapeText(item.upside)}</td><td>${escapeText(item.cost)}</td></tr>`).join("")}</tbody></table></div>`;
}

function explain(mission: Mission, progress: MissionProgress): string {
  const count = mission.review.filter((item) => progress.checks.includes(item.id)).length;
  return `<div class="stage-heading"><p class="eyebrow">05 / EXPLAIN</p><h2 id="stage-title">Make your case</h2></div>
    <p class="lesson-lead">${escapeText(mission.explain.prompt)}</p>
    <section class="review-section" aria-labelledby="review-title"><div class="subsection-heading"><h3 id="review-title">A design review, by you</h3><span data-review-count>${count} of ${mission.review.length} checked</span></div>
      <div class="review-list">${mission.review.map((item) => `<label class="review-item" for="review-${escapeText(mission.id)}-${escapeText(item.id)}"><input type="checkbox" id="review-${escapeText(mission.id)}-${escapeText(item.id)}" data-check="${escapeText(item.id)}" ${progress.checks.includes(item.id) ? "checked" : ""}><span>${escapeText(item.text)}</span></label>`).join("")}</div>
      <p class="small-muted">Checking these is a reflection on your work, not an automated assessment.</p>
    </section>
    <h3>Go one level deeper</h3>${textList(mission.explain.followups, "prompt-list")}
    <details class="sample-explanation"><summary><span>${icon("book")}See an example explanation</span>${icon("chevron")}</summary><p>${escapeText(mission.explain.sample)}</p></details>
    <div class="complete-panel"><div><h3>${progress.completed ? "Marked complete. Keep the idea moving." : "Ready to call this one practiced?"}</h3><p>You decide when to mark it. You can reopen it anytime.</p></div><button type="button" class="button button--primary" data-action="complete">${icon("check")}${progress.completed ? "Mark incomplete" : "Mark complete"}</button></div>`;
}

export function renderMission(
  mission: Mission,
  stage: StageId,
  progress: Progress,
): string {
  const entry = progress.missions[mission.id] ?? {
    stage,
    checks: [],
    completed: false,
  };
  const index = stages.findIndex((item) => item.id === stage);
  const previous = stages[index - 1];
  const next = stages[index + 1];
  const nextMission = missions[missions.findIndex((item) => item.id === mission.id) + 1];
  let content: string;
  switch (stage) {
    case "problem":
      content = problem(mission);
      break;
    case "attempt":
      content = attempt(mission);
      break;
    case "twist":
      content = twist(mission);
      break;
    case "compare":
      content = compare(mission, progress.language);
      break;
    case "explain":
      content = explain(mission, entry);
      break;
  }

  return `<main id="main-content" class="mission-main" tabindex="-1">
    <a class="back-link" href="#/">${icon("back")}All missions</a>
    <div class="mission-heading"><div><p class="eyebrow">MISSION ${mission.number} / ${String(missions.length).padStart(2, "0")}<span class="heading-separator"></span>${escapeText(mission.category)}</p><h1>${escapeText(mission.title)}</h1><p>${escapeText(mission.tagline)}</p></div><span class="reader-status ${entry.completed ? "reader-status--complete" : ""}">${entry.completed ? icon("check") : '<span class="status-dot"></span>'}${entry.completed ? "Marked complete" : "Self-paced practice"}</span></div>
    <div class="reader-layout">
      <aside class="reader-sidebar"><nav aria-label="Mission stages">${stages.map((item, position) => `<a class="stage-link ${item.id === stage ? "stage-link--current" : ""}" href="${missionHref(mission.id, item.id)}" ${item.id === stage ? 'aria-current="step"' : ""}><span class="stage-number">${String(position + 1).padStart(2, "0")}</span><span>${escapeText(item.label)}</span>${item.id === stage ? icon("arrow") : ""}</a>`).join("")}</nav>
        <div class="workspace-note">${icon("code")}<strong>Your editor is the workspace.</strong><p>Sketch and code locally. This lab supplies the problem, not another development environment.</p><span>No uploads. No grading.</span></div>
      </aside>
      <div class="reader-content"><section class="lesson-panel" aria-labelledby="stage-title">${content}</section>
        <nav class="stage-pagination" aria-label="Continue this mission"><a class="pagination-back" href="${previous ? missionHref(mission.id, previous.id) : "#/"}">${icon("back")}${previous ? escapeText(previous.label) : "All missions"}</a><span class="page-position">${index + 1} / ${stages.length}</span><a class="button button--primary" href="${next ? missionHref(mission.id, next.id) : nextMission ? missionHref(nextMission.id) : "#/"}">${next ? escapeText(next.label) : nextMission ? "Try the next mission" : "Back to missions"}${icon("arrow")}</a></nav>
      </div>
    </div>
  </main>`;
}
