# Make the diagram a Claude artifact

The built file is prepared for an artifact. `scripts/build.mjs` writes the `<title>` and the
`<meta name="claude:search">` tag. The file has all CSS, JS, and data inline. No change to the file is necessary.

Always run `scripts/validate.mjs` first. Publish only a file that got `PASS`.

## Select an option

| Situation | Option |
|---|---|
| Claude Code with the `claude-artifacts` connector, new diagram | A |
| The artifact exists and the diagram changed | B |
| The artifact exists and only a label, note, or step changed | C |
| The connector has no tool that publishes from files | D |
| No connector (claude.ai chat, desktop app) | E |

### A. New artifact from the file (recommended)

1. Put the built file in the working folder or in the session scratchpad. The connector refuses a file in `/tmp`.
2. Call `mcp__claude-artifacts__guide` with `topic: "pages"` one time in the session.
3. Call `mcp__claude-artifacts__publish_files`:
   - `files`: `[{ "as": "index.html", "path": "<absolute path of the built file>" }]`
   - `title`: the diagram `title`
   - `icon`: `diagram`
4. Give the user the `url` from the result. Keep the `slug` and the `version` for later changes.

### B. New version of an existing artifact

1. Change `diagram.json`. Build and validate again.
2. Call `get_artifact` with the slug. Read `version` and `read`.
3. Call `publish_files` with the same `files`, plus `slug` and `base_version` (the `version` from step 2).
4. If `read` is `users`, `org`, or `public`, also pass `shared_live` with that value. For `public`, also pass `artifact_title`.

### C. Small change without a build

Call `edit_version` with `slug`, `base_version`, and `edits`. Each edit replaces one exact text in the data block,
for example `"label": "look up"` with `"label": "resolve"`. Include sufficient text to make `old_text` unique.
The local HTML file then differs from the artifact. Make the same change in `diagram.json`.

### D. Publish the content directly

Call `publish_version` with `title`, `icon`, and `content` (the full text of the built file). Do not pass `slug` for a new artifact.

### E. No connector

- In a claude.ai chat: give the full built file as one HTML artifact. It is one self-contained document, so it runs as it is.
- The user can also attach the built file to a chat and ask Claude to show it as an artifact.

## Limits in an artifact

- A link to one flow works with a plain hash: `<artifact url>#<flow-id>`. The page also sets this hash when the reader selects a flow.
- The local test link `#flow=<id>&step=<n>&once` does not work in an artifact. An artifact passes only a plain `#name`.
- A flow `id` must not be `settings`, `sidebar`, `customize`, `upgrade`, `downloads`, or start with `comment-`. The validator stops these ids.
- A new version reloads the page for each reader. The player starts the flow again. No data is lost.

## Who can see it

- A new artifact is private to its owner.
- The connector cannot share an artifact. The owner shares it from the artifact page on claude.ai.
- Tell the user that you "created" or "updated" the artifact. Do not say "published", because readers think that means "shared".
- Do not make an artifact from a diagram that shows data the user called sensitive. Give the file and let the user decide.
