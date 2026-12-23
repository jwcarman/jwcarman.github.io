---
title: "clew 0.5.0: tell clients what just happened"
description: "clew 0.4.0 and 0.5.0 add MCP Events, with five places to keep them, and fix a startup failure that could print an encryption key."
date: 2026-12-23T14:47:00Z
kind: note
projects: [clew]
---

[clew](/projects/#clew) 0.4.0 added the MCP Events extension, and 0.5.0 follows within a day, with one more place to keep events and a way to watch them. This note covers both releases.

## First, check your logs

If you set `clew.replay.previous-keys` in 0.1.0 through 0.3.0, read this part. When the indexes of that list had a gap, clew failed at startup and printed an encryption key in the error. Since 0.4.0, the error names only the property. If one of your keys is in a log, replace it.

## Publish an event, and clients can read it

An MCP event tells a client that something happened in your application. In clew, it's a record:

```java
@ClewEvent(name = "incident_opened", description = "An incident was opened")
public record IncidentOpened(
    String incidentId, String team, Severity severity, String summary) {}
```

You publish it the way you'd publish any Spring event:

```java
publisher.publishEvent(new IncidentOpened(id, team, severity, summary));
```

clew stores the event, and a client polls for whatever is new since it last asked. A client can filter by the event's arguments, and you decide who may subscribe. By default, any caller who can reach the endpoint can read an event, so guard the ones that need it.

Events are off until you set `clew.events.enabled=true`. The extension is in beta, and so is clew's support for it, which may change in any minor release. Clients have to poll for now, because clew doesn't support push or webhook delivery yet.

## Five places to keep them

Events can live in memory, a JDBC database, Redis, Kafka, or, new in 0.5.0, NATS JetStream. The choice matters most when you publish inside a transaction. The JDBC store writes the event in your transaction, so the event and the change it reports are both kept or both lost. The other stores write just after the commit, so if that write fails, the change stays and the event is lost.

0.5.0 also measures each write to the store and each cleanup of expired events, whichever store you choose. A failed write shows up in `clew.event.append.duration`. The Kafka store is now tested on Redpanda too.

## Upgrading from 0.3.0

The breaking changes are all in 0.4.0:

- **Renamed properties:** `clew.replay.active-key` and `clew.replay.previous-keys` are now `clew.encryption.active-key` and `clew.encryption.previous-keys`. clew won't start while an old name is set. Unless a key leaked, keep the same keys, and tokens sealed before the upgrade still open.
- **New packages:** `clew-api` has a package for each feature, so your imports change. `ClewTool`, for example, is now in `org.jwcarman.clew.api.tool`.
- **Typed claims:** `ctx.identity().claims()` returns a `ClewClaims` instead of a map. Check your own SpEL too, because `claims()['tier']` still parses and fails only when it runs.
- **JSON in `clew-model`:** free-form JSON is now a Jackson tree instead of a map.
- **Exception translators:** a `ClewExceptionTranslator` takes only an `Exception` type.
- **Connection pools:** with `clew-task-jdbc` and JPA, a journaled step inside a transaction now takes a second connection, so your pool may need to grow. That comes from a fix: a step could commit your tool's changes early, and a later rollback didn't undo them.

The full notes are on the [0.4.0](https://github.com/jwcarman/clew/releases/tag/0.4.0) and [0.5.0](https://github.com/jwcarman/clew/releases/tag/0.5.0) releases, and the [Events guide](/clew/guides/events/) has the rest.
