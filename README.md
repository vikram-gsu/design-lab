# Design Lab

**[Open the course](https://vikram-gsu.github.io/design-lab/)** |
[Source and practice files](https://github.com/vikram-gsu/design-lab)

A small field guide for practicing low-level design. Work through six
problem-first missions in your own editor, then compare idiomatic Python and
TypeScript designs. Interview reasoning is the goal, not production infrastructure.

## Open the lab

The prepared application runs with Python and PowerShell:

```powershell
.\start.ps1
```

Open **http://127.0.0.1:5173**. Keep the terminal open while using the lab.
Choose another port with `.\start.ps1 -Port 5174`.

Use the moon/sun button in the header to switch between light and dark themes.
The lab follows your system appearance until you choose; your choice is then
remembered in this browser without changing learning progress.

If `dist` is missing, build it first using Node.js 22.12 or newer:

```powershell
npm ci
npm run build
.\start.ps1
```

No accounts, remote assets, application service, or runtime packages are required
by the built site. The Python server serves only the built `dist` directory and
listens on the local loopback address.

## How to practice

Choose any mission. Read the problem, make a small design in your own editor,
adapt it to the requirement twist, compare alternatives, and explain your choices.
Hints and references are available whenever you want them.

| Mission                      | The design pressure                                                   |
| ---------------------------- | --------------------------------------------------------------------- |
| Pricing rules                | Combine policies without tangling them into the checkout calculation. |
| Multi-provider importer      | Normalize incompatible provider data at a boundary.                   |
| Order lifecycle              | Represent legal changes and reject invalid transitions.               |
| Notification hub             | Decouple consumers and define delivery behavior.                      |
| Undoable editor              | Model reversible edits and branching history.                         |
| Configurable report exporter | Separate rendering, composition, and external effects.                |

Use Python, TypeScript, or another language for your own attempts. The curated
references cover Python and TypeScript only. The site does not execute, upload,
or grade your code. Its checklists and completion markers are self-reported.
Later topics are explicitly planned, not hidden finished missions.

Progress is saved in this browser for this exact address and port. Changing
browsers, hostnames, or ports creates separate progress; private browsing or
cleared browser storage may discard it. There is no synchronization or backup.
The lab shows a notice if browser storage cannot be used.

## Hosting

GitHub Pages hosts the course. The **Validate and deploy course** GitHub Actions
workflow checks formatting, tests the application and both sets of reference
programs, builds the site, and runs the browser checks. Successful pushes to the
default branch deploy automatically; the workflow can also be run manually.

Only the built `dist` directory is published as the website. Your attempts under
`workspace` are saved in the repository but are not served, graded, or included in
the curated course checks. Local development works independently of hosting.

## Development

```powershell
npm run dev
npm run build
npm test
python -m unittest discover -s references\python
npm run test:browser
npm run format:check
```

Python 3.10 or newer is required for the supplied Python references. Browser
checks use an installed Microsoft Edge and a temporary preview server; run the
build first. No additional browser download is needed.

To exercise just the supplied TypeScript references, run
`npm run test:references`. These commands exercise the provided designs, not
your own attempts. Both sets of source files live under `references`, and
the site displays that actual source rather than separately maintained snippets.

If an older npm release fails internally during installation, use a current
isolated resolver without changing your global installation:

```powershell
npm exec --yes --package=npm@11.21.1 -- npm ci
```
