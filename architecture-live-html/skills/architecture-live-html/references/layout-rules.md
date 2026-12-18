# Layout rules

These rules are adapted from archify (`references/authoring-defaults.md`, "Layout and routing").
You set `pos` for each node. The template draws the edges.

## Place the nodes

Use the real connections to choose positions.

- **Start:** put the first actor near `[40, 40]` or on the main row near `x = 40`. Do not leave an empty top or left margin.
- **Main path:** the main journey of the reader. Put its nodes on one row, left to right, in reading order.
- **Store or branch:** put it directly above or below the node that owns, reads, or writes it. Use the same `x`, so the edge is one straight line.
- **One side:** keep all stores and branches of one row on the same side of the row, when that is possible.
- **Return:** a response to an earlier node uses the reverse edge of the request. The template draws the two edges as parallel lines.
- **Second entrance:** when a node already has an incoming edge on one side, put the new source on a different side, usually above or below.
- **Group:** put the members of a group in one compact block. Keep each node that is not a member out of that block. The boundary is 22px larger than its members (34px at the top).

## Set the gaps

- **Horizontal gap** between two connected nodes: `6.5px × (label characters + 5) + 21px`. The `+ 5` is the space for the step numbers. Example: `GET upstream` has 12 characters, so the gap is 132px or more.
- **Vertical gap** between two connected nodes: 80px or more.
- **Minimum distance** between two nodes that are not connected: 20px. The validator stops at a smaller distance.
- **Default node size:** 150 × 60. A column pitch of 320px and a row pitch of 140px are good first values.

## Keep the canvas readable

- Keep the canvas width at 1240px or less. If the diagram is wider, use a second row.
- Keep each edge label short: the action, the protocol, or the payload. Put more detail in the step `note`.
- Keep the node count low. Show the nodes that the flows use. A node that no flow uses adds noise.

## How the template draws an edge

The template selects the first path that touches no node:

1. A straight line, when the two nodes are aligned.
2. A line with one elbow or one corner.
3. A detour around the nodes in the way. For nodes on one row, the detour goes below the row first, then above. For nodes in one column, it goes right first, then left.

More facts:

- A line is always drawn below the nodes. A line is never on top of a node.
- A label moves along its edge when its usual position is on a node, on a different line, or on a different label.
- Two lines can cross each other. The template does not prevent that.

## When the validator reports a crossing

The error `Edge "x" goes through node "y"` means that the template found no free path. Do one of these:

1. Move the node that is in the way, or move one endpoint. This is the best correction.
2. Add space: a detour needs a free channel of 36px or more below, above, or beside the nodes.
3. Add `via` waypoints to the edge. The template then draws exactly that path.

Good layout is still the best tool. Aligned nodes give straight lines, and straight lines are the easiest to read.
