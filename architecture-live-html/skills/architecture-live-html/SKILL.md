---
name: architecture-live-html
description: Create a live architecture or flow diagram as one self-contained HTML file. Edges have a direction and a label, steps have numbers, a token moves along each edge, nodes highlight, and the reader can play, pause, step, and switch between named flows. The file can also be published as a Claude artifact. Use when the user asks for a live, interactive, animated, or step-through flow or architecture diagram in HTML, a request or data flow walkthrough, or a diagram with more than one named flow (for example "upload path" and "download path"). NOT for static images, Mermaid, PNG/SVG/WebM export, sequence/ERD/class/tree/timeline/waterfall diagrams, explainer pages, PR diagrams, or code analysis. Use archify for those.
license: Apache-2.0
---

# Architecture Live HTML

This skill makes one HTML file. The file has inline CSS and JS and opens directly in a browser.
You write diagram data as JSON. `scripts/build.mjs` puts the data into `assets/template.html`.
Do not edit the CSS or JS of the template for one diagram.

`<skill-dir>` is the folder that contains this file.

## 1. Collect the facts

Get these three things from the user or from the source code. Ask for a fact that is missing. Do not invent a fact.

- **Components:** name, role, and the group that contains it (if there is one).
- **Connections:** source, target, and what moves on the connection (action, protocol, or payload).
- **Flows:** a name for each flow and its steps in order. One flow is sufficient. Do not add a second flow that the user did not ask for.

## 2. Write the diagram data

Write `diagram.json` in a temporary folder. Read [references/data-model.md](references/data-model.md) for all fields and a full example.

Rules that the validator enforces:

- Each edge has `from`, `to`, and a `label` that is not empty.
- There is a maximum of one edge for each direction between two nodes. If a flow uses a connection two times, use the same edge in two steps.
- A request and its response are two edges (A to B, and B to A). The template draws them as two parallel lines.
- Each flow step names one edge. The order of `steps` is the order of the animation.
- A flow `id` uses only letters, digits, and hyphens.

## 3. Set the layout

You set `pos` for each node. Read [references/layout-rules.md](references/layout-rules.md) before you set positions.
The short version:

- Put the main path on one row, from left to right, in reading order.
- Put a store or a branch directly above or below the node that owns it.
- Align connected nodes on one axis. An aligned edge is one straight line.
- Leave sufficient gap for the edge label. The validator tells you the necessary gap.

The template draws the lines. A line goes around a node that is in its way, and a line is never on top of a node.

## 4. Build

```bash
node <skill-dir>/scripts/build.mjs <diagram.json> <output.html>
```

## 5. Validate

```bash
node <skill-dir>/scripts/validate.mjs <output.html>
```

The validator does three checks:

1. Data: ids, labels, directions, node overlap, flow steps.
2. Self-contained: the file loads no external resource.
3. Browser: headless Chrome stops each flow on step 1, then plays each flow to the end. It counts the nodes and edges that the flow highlighted. It also reports each edge that goes through a node.

Correct each `ERROR` in `diagram.json`, then build and validate again. Correct each `WARN`, or tell the user why it stays.
If Chrome is not found, the browser check does not run. Tell the user that the animation was not checked.
Do not tell the user that the diagram is correct before the validator prints `PASS`.

## 6. Deliver

Reply with a link to the HTML file (absolute path) and one sentence about what the diagram shows.
State the facts that you assumed.

To publish the file as a Claude artifact, read [references/claude-artifact.md](references/claude-artifact.md).
Publish only when the user asks for an artifact, a link, or a page to share.

## What the reader gets

- The diagram is live when it opens. The first flow starts automatically and repeats (Loop is on).
- Each arrow of the selected flow shows dashes that move toward its arrowhead. This shows the data direction at all times.
- Flow buttons: switch between the named flows. Nodes and edges that the flow does not use become dim.
- Play / Pause, Prev, Next, Restart, Loop. Keyboard: Space, Left arrow, Right arrow. Pause stops all motion.
- A step list. Click a step to go to it.
- Step numbers on each edge label. A token moves along the current edge. The target node pulses when the token arrives.
- Dark and light theme. If the operating system has "reduce motion" on, the page starts paused. Motion starts when the reader presses Play.
- Link to one flow: `output.html#<flow-id>`.
