---
title: "clew 0.7.0: events that come to you"
description: "clew 0.7.0 pushes events to clients over HTTP and stdio, and 0.6.0 serves files as resources and enforces validation constraints it used to ignore."
date: 2026-12-25T11:04:00Z
kind: note
projects: [clew]
---

When [clew](/projects/#clew) added MCP Events, a client had to keep asking whether anything was new. In 0.7.0, it can keep one request open, and clew sends each event as it comes. This note also covers 0.6.0, which came out the day before.

## Push delivery

You don't have to change how you publish. If events are on, push is on too, over both HTTP and stdio, and it uses the same events, filters, and access rules as polling. To turn it off, set `clew.events.push.enabled=false`.

How fast an event arrives depends on where you keep your events. With Redis and NATS, the store tells every node right away. With the others, each node checks the store, so an event arrives within about a second. Either way, you can publish on one node and reach a client connected to another.

A few things to know before you rely on it:

- **Streams end.** One lasts an hour at most, or until the caller's JWT expires. The client reconnects and picks up where it left off, with every event the store still has.
- **Restricted Redis and NATS users need one more right.** clew announces new events on a channel of its own, and the [Events guide](/clew/guides/events/#push) gives the names.
- **Check your proxy's timeout.** It has to be longer than the heartbeat, which is 30 seconds by default.
- **Some events are still poll-only.** Those are the ones you supply through your own `ClewEventSource`.

Events are still in beta, and push is too.

## Serve a file as a resource

Since 0.6.0, a resource method can return a Spring `Resource`:

```java
@ClewResource(uri = "docs://handbook", description = "The staff handbook")
public Resource handbook() {
  return new ClassPathResource("handbook.pdf");
}
```

clew works out the MIME type from the file name and decides whether to send text or base64. If the file doesn't exist, the client sees "Resource not found". clew reads the whole file into memory for each request, so this suits documents and pictures better than videos.

## Constraints that count

You can put a Jakarta Validation constraint inside a type, as in `List<@Size(max = 4) String>`. On a tool parameter, clew used to ignore it. Now the constraint is in the schema the model sees, and clew refuses a call that breaks it.

0.6.0 also fixes `Optional` inside a list, array, or map. clew described most of those as objects, so it refused valid calls.

## Before you upgrade

- **Your application may not start, on purpose.** If a constraint sits where a schema can't express it, such as on a wildcard, clew now fails at startup and names the parameter. Move the constraint or remove it.
- **Some calls that worked may be refused,** because clew now enforces constraints it used to ignore.
- **Event names can't start with `mcp.`,** since the protocol may use that prefix for its own.
- **Two constructors changed:** `JdbcEventStore` and `RedisEventStore` each take one more argument. If Spring Boot configures your store, you don't need to do anything.

The full notes are on the [0.6.0](https://github.com/jwcarman/clew/releases/tag/0.6.0) and [0.7.0](https://github.com/jwcarman/clew/releases/tag/0.7.0) releases. If you're deciding between clew and Spring AI, the docs now have [a comparison](/clew/clew-and-spring-ai/) that says when to choose each.
