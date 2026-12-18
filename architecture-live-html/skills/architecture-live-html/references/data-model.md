# Data model

The diagram is one JSON object. `scripts/build.mjs` puts it into the HTML file.

## Fields

| Field | Required | Meaning |
|---|---|---|
| `title` | yes | Page title. |
| `subtitle` | no | One line below the title. |
| `nodes[]` | yes | The components. |
| `groups[]` | no | A dashed boundary around nodes. |
| `edges[]` | yes | The connections. Each edge has one direction. |
| `flows[]` | yes | The named flows. One or more. |

### Node

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | Unique id. |
| `label` | yes | Name in the box. Keep it below 20 characters. |
| `sublabel` | no | Small second line (host, port, repository key, command). |
| `type` | no | Sets the color. Default: `external`. |
| `pos` | yes | `[x, y]` of the top-left corner, in pixels. |
| `size` | no | `[width, height]`. Default: `[150, 60]`. |

Node types (the same semantic types as archify):

| Type | Use for |
|---|---|
| `frontend` | Client, CLI, browser, UI |
| `backend` | Service, API, worker |
| `database` | Database, cache, storage, repository |
| `cloud` | Cloud or infrastructure service, CDN, load balancer |
| `security` | Authentication, authorization, secrets |
| `messagebus` | Queue, topic, event stream |
| `external` | A system that the user does not own |

### Group

`{ "label": "Artifactory", "wraps": ["node-id", "node-id"] }`

### Edge

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | Unique id. |
| `from`, `to` | yes | Node ids. The arrow points to `to`. |
| `label` | yes | What moves on the edge. Keep it below 16 characters. |
| `via` | no | `[[x, y], ...]` waypoints. Use only when the validator reports that the edge goes through a node. |

Automatic lines: a straight line when the two nodes are aligned, else a line with one elbow. If a node is in the way, the line goes around it.

### Flow

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | Letters, digits, and hyphens only. It is also the link: `file.html#<id>`. |
| `name` | yes | Text on the flow button. |
| `description` | no | One or two sentences. Shown before the flow starts. |
| `steps[]` | yes | `{ "edge": "<edge id>", "note": "<optional sentence>" }`, in order. |

Step numbers come from the order of `steps`. One edge can be in more than one step.

## Example

```json
{
  "title": "npm package resolution through Artifactory",
  "subtitle": "jf npm install → virtual repository → remote repository → npmjs",
  "nodes": [
    { "id": "cli", "type": "frontend", "label": "JFrog CLI", "sublabel": "jf npm install", "pos": [40, 180] },
    { "id": "virtual", "type": "backend", "label": "Virtual repo", "sublabel": "npm-virtual", "pos": [360, 180] },
    { "id": "remote", "type": "backend", "label": "Remote repo", "sublabel": "npm-remote", "pos": [680, 180] },
    { "id": "cache", "type": "database", "label": "Remote cache", "sublabel": "npm-remote-cache", "pos": [680, 320] },
    { "id": "upstream", "type": "external", "label": "npm registry", "sublabel": "registry.npmjs.org", "pos": [1010, 180] }
  ],
  "groups": [{ "label": "Artifactory", "wraps": ["virtual", "remote", "cache"] }],
  "edges": [
    { "id": "cli-virtual", "from": "cli", "to": "virtual", "label": "GET package" },
    { "id": "virtual-cli", "from": "virtual", "to": "cli", "label": "200 tarball" },
    { "id": "virtual-remote", "from": "virtual", "to": "remote", "label": "look up" },
    { "id": "remote-virtual", "from": "remote", "to": "virtual", "label": "artifact" },
    { "id": "remote-cache", "from": "remote", "to": "cache", "label": "read / store" },
    { "id": "cache-remote", "from": "cache", "to": "remote", "label": "hit / miss" },
    { "id": "remote-upstream", "from": "remote", "to": "upstream", "label": "GET upstream" },
    { "id": "upstream-remote", "from": "upstream", "to": "remote", "label": "200 tarball" }
  ],
  "flows": [
    {
      "id": "cache-miss",
      "name": "First download (cache miss)",
      "description": "The remote repository gets the package from npmjs and stores it.",
      "steps": [
        { "edge": "cli-virtual" },
        { "edge": "virtual-remote" },
        { "edge": "remote-cache", "note": "The remote repository reads its cache." },
        { "edge": "cache-remote", "note": "Cache miss." },
        { "edge": "remote-upstream" },
        { "edge": "upstream-remote" },
        { "edge": "remote-cache", "note": "The remote repository stores the tarball." },
        { "edge": "remote-virtual" },
        { "edge": "virtual-cli" }
      ]
    },
    {
      "id": "cache-hit",
      "name": "Later download (cache hit)",
      "description": "The package is in the remote cache. Artifactory does not call npmjs.",
      "steps": [
        { "edge": "cli-virtual" },
        { "edge": "virtual-remote" },
        { "edge": "remote-cache" },
        { "edge": "cache-remote", "note": "Cache hit." },
        { "edge": "remote-virtual" },
        { "edge": "virtual-cli" }
      ]
    }
  ]
}
```
