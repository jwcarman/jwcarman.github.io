---
title: "clew 0.3.0: servers that ship their own skills"
description: "clew 0.3.0 adds the MCP Skills extension: drop a folder with a SKILL.md into your app, and clew serves it as a skill, checked at startup."
date: 2026-12-22T13:45:00Z
kind: note
projects: [clew]
---

[clew](/projects/#clew) 0.3.0 delivers what [0.2.0 promised](/writing/clew-0-2-0/): the MCP Skills extension. A server can now ship the instructions for using it along with the server itself.

## A skill is a folder

Put a folder with a `SKILL.md` under `skills/` on your classpath, and clew serves it as a skill, along with every file beside it. Each file gets a `skill://` address, and a manifest lists every file with its size and SHA-256 digest, so a client can check what it loaded. The skills methods appear only when a server has a skill.

By default, clew looks only in your application's own `skills/` folder and ignores dependency jars. To serve a library's skills too, list its folder in `clew.skills.locations`.

## Checked at startup

As with everything else in clew, a skill a host would reject fails startup. clew checks the Agent Skills rules for names and lengths, file names that have to fit in a URI, and a limit of 512 files and 16 MiB per skill.

It checks the frontmatter too, and that one is subtle. YAML 1.1 and YAML 1.2 can read the same unquoted value differently, so clew makes sure hosts on either version read it alike, and tells you which value to quote.

## New examples

The everything example has a `labyrinth-guide` skill, with a nested skill that its instructions point to. Two new examples each show one feature on its own: `apps` draws trail cards in an MCP Apps view, and `skills` plans a trip.

## One breaking change

`ClewContext` splits into one type per kind of handler: `ClewToolContext`, `ClewPromptContext`, `ClewResourceContext`, and `ClewCompletionContext`, which carries only the caller's identity. A handler that declares the wrong one fails startup, so switch each handler that takes a `ClewContext` to its own type.

0.3.0 also fixes one crash: a huge decimal such as `1e400` in an integer `Mcp-Param` header is now an ordinary header mismatch, not a crash or a hang.

The full notes are on the [0.3.0 release](https://github.com/jwcarman/clew/releases/tag/0.3.0).
