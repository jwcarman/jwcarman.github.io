---
title: "clew 0.2.0: tools that bring their own screens"
description: "clew 0.2.0 adds MCP Apps, so a tool can hand the client an interactive view, plus streamed results, your own output schemas, and two fixes."
date: 2026-12-21T20:20:00Z
kind: note
projects: [clew]
---

Less than a day after [its first release](/writing/clew-0-1/), [clew](/projects/#clew) 0.2.0 is out, and it adds MCP Apps.

## A tool with a view

With MCP Apps, a tool can come with a view: an HTML page the client shows the user, which can call tools of its own. In clew, `@ClewApp` links a tool, or every tool on a bean, to a `ui://` view. The view loads from `classpath:ui/<path>.html`, or a `ui://` `@ClewResource` serves it, and clew checks every link, path, and file at startup.

A tool marked `AppVisibility.APP` is one only a view can call, so the model never sees it. And a handler can ask `ctx.supportsApps()` whether the client can show views at all.

## Ariadne's thread, drawn

The everything example now has a labyrinth map. `show_map` and `describe_room` draw it, and a click lays Ariadne's thread through the maze with `unwind_thread`, a tool only the view can call.

It's in the clew everything 0.2.0 images now. A client that shows no views, Claude Code among them, gets a text map instead. To see the labyrinth drawn, you need a host that shows MCP Apps views, and [Try clew](/clew/try-clew/#the-map-view) explains how to run one.

## Also in 0.2.0

- **Streams:** a tool can return a `Stream` or an `Iterator`. clew drains it, advertises the schema a `List` would get, and always closes the stream, even when an element fails.
- **`ToolResult<T>`:** sends a value as structured content, with text of your choosing in place of the JSON.
- **Your own output schema:** `@ClewTool(outputSchema = ...)` advertises a schema from the classpath, as `inputSchema` already did for input, and output validation checks results against it.
- **Fixes:** a tool that returns a list of content blocks now sends them as content, in order. A NaN or an infinity in a structured result becomes a tool error instead of breaking the number schema.
- **One dependency change:** clew now uses `swagger-annotations` 3.0.0, the Jackson 3 line, for `@Schema`.

## Next up

In 0.3.0, I plan to add the MCP Skills extension, so a server can ship the instructions for using it along with the server itself. You'd drop a folder with a `SKILL.md` into your app's resources, and a client that supports skills would list it and load it when a task calls for it.

The full notes are on the [0.2.0 release](https://github.com/jwcarman/clew/releases/tag/0.2.0).
