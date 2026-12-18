# architecture-live-html

A skill for Claude Code. It makes a live architecture or flow diagram as one self-contained HTML file.

- Each arrow has a direction and a label. Dashes move toward the arrowhead.
- A token moves along the steps in order. Each step has a number.
- The reader can play, pause, step, loop, and switch between named flows (for example "upload path" and "download path").
- Nodes highlight when the flow reaches them.
- Lines go around nodes. The validator stops a diagram where a line goes through a node.
- The file opens directly in a browser. It can also become a Claude artifact.

## Install

```
/plugin install architecture-live-html --marketplace bhanurp/claude-mods
```

## Use

Ask for a diagram, for example:

```
Make a live flow diagram of the CLI -> Artifactory -> remote repository resolution, with a cache-miss flow and a cache-hit flow.
```

Or call the skill by name: `/architecture-live-html:architecture-live-html`.

## Prerequisites

- Node 18 or later, for the build and validate scripts.
- Chrome, Chromium or Edge, for the browser check of the validator. Without one of these, the validator does the data checks only and gives a warning. Set `CHROME_PATH` if the browser is not in a standard location.

## What is in the skill

| File | Purpose |
|---|---|
| `skills/architecture-live-html/SKILL.md` | The workflow: collect facts, write data, set layout, build, validate, deliver |
| `skills/architecture-live-html/assets/template.html` | The HTML template with the flow player |
| `skills/architecture-live-html/scripts/build.mjs` | Puts the diagram data into the template |
| `skills/architecture-live-html/scripts/validate.mjs` | Data check, self-contained check, browser check |
| `skills/architecture-live-html/references/` | Data model, layout rules, Claude artifact options |

## Not for

Static images, Mermaid, PNG/SVG/WebM export, sequence/ERD/class/tree/timeline/waterfall diagrams. Use [archify](https://github.com/tt-a1i/archify) for those.

## License

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

The theme tokens, the semantic node types and the layout rules are derived from [archify](https://github.com/tt-a1i/archify) (Apache-2.0). The flow player, the routing, and the build and validate scripts are new.
