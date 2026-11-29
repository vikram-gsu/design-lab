import { getMission, missions } from "../content";
import type { Progress } from "../progress";
import { missionHref } from "../route";
import { escapeText, icon } from "./shared";

export function renderHome(progress: Progress): string {
  const first = missions[0];
  if (!first) throw new Error("The starter curriculum has no missions");
  const last = progress.lastMission ? getMission(progress.lastMission) : undefined;
  const next =
    (last && !progress.missions[last.id]?.completed ? last : undefined) ??
    missions.find((mission) => !progress.missions[mission.id]?.completed) ??
    first;
  const completed = missions.filter(
    (mission) => progress.missions[mission.id]?.completed,
  ).length;
  const nextProgress = progress.missions[next.id];
  const revisiting = completed === missions.length;
  const nextStage = revisiting ? "problem" : (nextProgress?.stage ?? "problem");

  return `<main id="main-content" class="home-main" tabindex="-1">
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="eyebrow"><span class="tiny-line"></span>A field guide for deliberate practice</p>
        <h1 id="hero-title">Build your<br><em>design instinct.</em></h1>
        <p class="hero-description">Small systems. Real decisions. Learn low-level design by trying an approach, changing the rules, and understanding the trade-offs.</p>
        <div class="hero-tags"><span>Python</span><span>TypeScript</span><span>Your own editor</span></div>
        <p class="hero-footnote">${icon("code")}Less platform. More practice.</p>
      </div>
      <div class="hero-right">
        <div class="diagram-note" aria-hidden="true">
          <span class="diagram-dot"></span><span>What changes?</span><span class="diagram-path"></span><span class="diagram-box">a better question</span>
        </div>
        <a class="next-mission" href="${missionHref(next.id, nextStage)}">
          <div class="next-top"><span class="eyebrow">${revisiting ? "KEEP YOUR INSTINCT SHARP" : nextProgress ? "PICK UP YOUR THREAD" : "YOUR NEXT MOVE"}</span><span class="next-number">${next.number}</span></div>
          <span class="next-category">${escapeText(next.category)} / a small system</span>
          <h2>${escapeText(next.title)}</h2>
          <p>${escapeText(next.tagline)}</p>
          <div class="next-bottom"><span>${revisiting ? "Revisit a mission" : nextProgress ? "Continue your mission" : "Begin your first mission"}</span><span class="arrow-circle">${icon("arrow")}</span></div>
        </a>
        <div class="hero-caption"><span class="caption-line"></span>Make a choice. See what it costs.</div>
      </div>
    </section>

    <section class="mission-section" aria-labelledby="missions-title">
      <div class="section-heading">
        <div><p class="eyebrow">YOUR PRACTICE TRAIL</p><h2 id="missions-title">Six systems. A sharper toolkit.</h2></div>
        <p class="section-side-note">Self-paced. No locks.<br>Choose a mission and make it yours.</p>
      </div>
      <div class="trail-progress">
        <div class="progress-track" role="progressbar" aria-label="Missions marked complete" aria-valuenow="${completed}" aria-valuemin="0" aria-valuemax="${missions.length}"><span style="width:${(completed / missions.length) * 100}%"></span></div>
        <span>${completed} / ${missions.length}<span class="muted"> completed by you</span></span>
      </div>
      <div class="mission-grid">
        ${missions
          .map((mission) => {
            const entry = progress.missions[mission.id];
            const state = entry?.completed ? "complete" : entry ? "active" : "new";
            const stage = entry?.completed ? "problem" : (entry?.stage ?? "problem");
            return `<article class="mission-card mission-card--${mission.color}">
            <a href="${missionHref(mission.id, stage)}">
              <div class="card-top"><span class="mission-number">${mission.number}</span><span class="category-pill">${escapeText(mission.category)}</span></div>
              <h3>${escapeText(mission.title)}</h3>
              <p>${escapeText(mission.tagline)}</p>
              <div class="card-metadata"><span>5 steps</span><span class="metadata-dot"></span><span>One evolving problem</span></div>
              <div class="card-bottom"><span class="mission-status mission-status--${state}">${state === "complete" ? icon("check") : '<span class="status-dot"></span>'}${state === "complete" ? "Marked complete" : state === "active" ? "In progress" : "Ready when you are"}</span><span class="card-arrow">${icon("arrow")}</span></div>
            </a>
          </article>`;
          })
          .join("")}
      </div>
    </section>

    <section class="practice-strip" aria-labelledby="practice-title">
      <div class="strip-icon">${icon("branch")}</div>
      <div class="strip-copy"><h2 id="practice-title">Not another pattern flashcard.</h2><p>Try a design in your editor. Meet a requirement twist. Compare alternatives. Then make your case.</p></div>
      <div class="loop-words" aria-hidden="true"><span>Try</span>${icon("arrow")}<span>Adapt</span>${icon("arrow")}<span>Explain</span></div>
    </section>

    <section class="coverage-section" aria-labelledby="coverage-title">
      <div class="section-heading"><div><p class="eyebrow">THE IDEAS BEHIND THE WORK</p><h2 id="coverage-title">A starter toolkit, not a rulebook.</h2></div></div>
      <p class="section-description">Classic patterns meet functions, types, immutable values, and simple interfaces. The goal is choosing a defensible design, not finding a reason to use more classes.</p>
      <details class="coverage-disclosure"><summary><span>${icon("book")}Explore the techniques behind these missions</span>${icon("chevron")}</summary>
        <div class="table-scroll"><table class="coverage-table"><thead><tr><th scope="col">Mission</th><th scope="col">Classic ideas</th><th scope="col">Other useful techniques</th></tr></thead>
        <tbody>${missions.map((mission) => `<tr><th scope="row">${escapeText(mission.title)}</th><td>${escapeText(mission.coverage.classic.join(", "))}</td><td>${escapeText(mission.coverage.modern.join(", "))}</td></tr>`).join("")}</tbody></table></div>
      </details>
    </section>

    <section class="roadmap-section" aria-labelledby="roadmap-title">
      <div><p class="eyebrow">LATER CHAPTERS</p><h2 id="roadmap-title">Room to keep growing.</h2><p>These are planned topics, not available missions. This starter is not complete coverage of the Gang of Four catalog or every modern technique.</p></div>
      <div class="roadmap-topics"><span>Object creation &amp; lifetimes <small>Planned</small></span><span>Tree-shaped models <small>Planned</small></span><span>Concurrency &amp; coordination <small>Planned</small></span><span>More pattern families <small>Planned</small></span></div>
    </section>
  </main>`;
}
