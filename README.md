# claude-mods

Mods and skills for Claude Code, by [bhanurp](https://github.com/bhanurp). Each folder is one mod.

## Install

Each mod installs with one command. Replace `<mod>` with a name from the [Mods](#mods) table.

At the prompt of a Claude Code session:

```
/plugin install <mod> --marketplace bhanurp/claude-mods
```

From a shell:

```
claude plugin install <mod> --marketplace bhanurp/claude-mods
```

Answer `y` to add the marketplace, then pick a scope. The marketplace is added one time. The next mod installs from it without the question.

Examples:

```
/plugin install session-prs --marketplace bhanurp/claude-mods
/plugin install architecture-live-html --marketplace bhanurp/claude-mods
```

Start a new session after the install, so that the mod loads.

## Update

```
claude plugin marketplace update my-mods
claude plugin update <mod>@my-mods
```

## Prerequisites

Each mod lists its own.

- `session-prs`: Claude Code with mods, and the GitHub CLI (`gh`) signed in. A Nerd Font and a terminal with link support are optional. See [its README](session-prs/README.md#prerequisites).
- `architecture-live-html`: Node 18 or later. Chrome, Chromium or Edge is optional and is used for the browser check. See [its README](architecture-live-html/README.md#prerequisites).

## Mods

| Mod | What it does |
|---|---|
| [session-prs](session-prs) | A band above the prompt that tracks the PRs your session used: status, CI, review, open comments, and buttons to review, fix CI, copy and dismiss. |
| [architecture-live-html](architecture-live-html) | A skill that makes a live architecture or flow diagram as one HTML file: animated arrows, numbered steps, play, pause and step controls, and named flows. |

## License

MIT. See [LICENSE](LICENSE). The `architecture-live-html` mod is Apache-2.0. See [its LICENSE](architecture-live-html/LICENSE).
