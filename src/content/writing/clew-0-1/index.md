---
title: "clew is out: durable MCP servers for Spring Boot"
description: "clew turns Spring bean methods into an MCP server, with elicitation, journaled replay, and long-running tasks that run on one node or many."
date: 2026-12-21T04:38:00Z
kind: note
projects: [clew]
---

[clew](/projects/#clew) is on Maven Central. It's a Spring Boot framework for building Model Context Protocol servers, written from scratch for MCP 2026-07-28, Java 25, and Spring Boot 4. Version 0.1.0 is the first release, and 0.1.1 follows it with two small fixes.

## What's in a name?

A clew (pronounced "clue") is a ball of thread. In the Greek myth, Ariadne gives one to Theseus before he goes into the Labyrinth to face the Minotaur. He unwinds it as he goes, and once the Minotaur is dead, he follows it back out.

That's clew's design. As a task runs, clew records each step the moment it finishes, and keeps that journal in a shared task store, Redis or a JDBC database, that outlives any one node. If a node is lost, another replays the journal and resumes the task at its first unfinished step. Hence the tagline: always find your way back.

The thread is also where the word "clue" comes from. A clew was what led you through a maze, so the word came to mean anything that leads you to an answer.

## A tool is a bean method

```java
@Component
public class WeatherTools {

  @ClewTool(description = "Reports the weather in a city", readOnly = Hint.TRUE)
  public String getWeather(
      @Schema(description = "The city, such as Cleveland") String city,
      @Schema(description = "celsius or fahrenheit; celsius when left out")
          Optional<String> unit) {
    return "Sunny in " + city;
  }
}
```

Run the application, and the server lists `get_weather`, with an input schema generated from the method's signature. The Java type alone decides what's optional: `unit` is an `Optional`, so a client may leave it out. Prompts, resources, resource templates, and completions work the same way, each with its own annotation.

## clew insists on descriptions

A model picks a tool and fills in its arguments from nothing but the names and descriptions it's sent. So clew won't start when a tool, prompt, or resource has a blank description, or when an argument the model sees has none, and the error names the fix.

## What "durable" means

Some calls take a while. A handler can stop to ask the user a question, then carry on with the answer. A long-running call can become a task the client polls. Tasks live in memory on one node, or in the shared Redis or JDBC store when you run several.

## What's in 0.1

The first release covers a lot of ground:

- **Everything a server offers:** tools, prompts, resources, resource templates, and completions, plus progress notifications, cancellation, and questions to the user mid-call.
- **Two transports:** Streamable HTTP, and stdio for a server the client launches. Over stdio, clew sends console logging and stray `println` calls to standard error, so they can't corrupt the JSON-RPC stream.
- **Schemas you can trust:** clew generates them with your application's own Jackson `JsonMapper`, honors Jakarta Validation and Swagger `@Schema` annotations, and lets you supply your own. It checks every tool call against the schema it advertised, strictly.
- **Durable tasks:** the MCP tasks extension, in memory, in Redis, or in a JDBC database. When a node dies, another takes over its task and resumes at the first unfinished step. Writing your own store? `clew-task-tck` holds the tests it has to pass.
- **Security:** an OAuth2 resource server, tested end to end with Keycloak 26, and Spring method security on handlers. When a tool throws, the client sees "Tool execution failed" unless you choose to say more, so internal details stay internal.
- **Observability:** Micrometer metrics and traces that follow the OpenTelemetry MCP semantic conventions, a client's trace context carried through, log context for every request, and audit events.
- **GraalVM native images,** over both transports, method security included.
- **Conformance:** clew runs the official MCP conformance suite, tasks scenarios included.
- **Examples:** runnable apps for HTTP, tasks, security, stdio, observability, and everything at once.

0.1.1 fixes two small things: the startup banner now shows clew's version in a native image, and each example app reports its own version.

## Try it without a JDK

clew everything is one server that uses every feature clew has, published as a native container image. With Docker and Claude Code, one command adds it:

```sh
claude mcp add --transport stdio clew-everything -- \
  docker run -i --rm ghcr.io/jwcarman/clew-everything-stdio
```

Your client has to speak MCP 2026-07-28. Claude Code does, and so does MCP Inspector with its modern protocol option.

## Add it to your app

Import `clew-bom`, then add `clew-streamable-http-spring-boot-starter` to serve over HTTP, or `clew-stdio-spring-boot-starter` for a server the client launches itself. clew is pre-1.0, so its API may still change. The [docs](/clew/) start with [Getting Started](/clew/guides/getting-started/).
