---
title: "Varve is out: one way to call an LLM from Java"
description: "Varve calls OpenAI, Anthropic, Gemini, and Bedrock through one Java API, arranges your context for caching, and tells you honestly how the call went."
date: 2026-12-31T13:51:00Z
kind: note
projects: [varve]
---

Every company that serves a large language model has its own Java client, and its own idea of what a conversation looks like. Write to one of them and you're tied to it. The differences that hurt are the ones you find out later: how it caches, how it fails, and what it does when you ask for two things at once.

[Varve](/projects/#varve) is one Java API for OpenAI, Anthropic, Gemini, and Amazon Bedrock, plus the many servers that speak OpenAI's Chat Completions, such as Ollama and LM Studio. The first release, 0.1.0, is on Maven Central.

## Ask, and see what came back

```java
var provider = AnthropicProvider.of(config -> config.apiKey(key));

var result = provider.infer(
    InferenceContext.of("Answer in one sentence.", "Why is the sky blue?"),
    InferenceOptions.of(model));

switch (result) {
  case Answer answer -> System.out.println(answer.text());
  case ToolCalls wanted -> System.out.println("It wants " + wanted.calls());
  case Truncated cut -> System.out.println("It ran out of room: " + cut.text());
  case Refusal refusal -> System.out.println("It will not say: " + refusal.reason());
  case Failure failure -> System.out.println(failure.kind() + ": " + failure.reason());
}
```

Those five are everything that can happen, and the compiler makes sure you've handled them all. An error from the vendor comes back as a `Failure`, which says whether trying again could help. There's also an honest "unknown": the connection dropped, and nobody can say whether the model answered and charged you for it.

## What's in a name?

A varve is one year's layers of sediment at the bottom of a lake: the same layers, in the same order, every year.

Varve does that with what a model gets to know. You fill in the layers: instructions, tools, summaries, history, state, memory, and the turn that's under way. Varve always puts what changes least first, because vendors charge much less for the beginning of a request they've seen before.

## Tools are methods

```java
class Bookings {
  @ToolMethod("Books a table.")
  String book(@Schema(description = "How many people.") @Min(1) @Max(12) int people) {
    return reserve(people);
  }
}

var tools = Toolbox.of(AnnotatedTools.of(new Bookings()));
```

The model is told the limits, and Varve checks them. If the model asks for a table for 40, it hears what was wrong, and your method never runs. That part is [methodical](/projects/#methodical) at work.

A toolbox can also hold the tools of an MCP server, and you can offer the model just the ones you name.

## Tested on real models

Varve's checks run against real models, and they turned up something you should know if you're building an agent. An agent needs tools to call, and an answer your program can read. Many services let you ask for both at once. On Bedrock, here's how often a model then looked something up with a tool and answered in the right shape:

| Model on Bedrock | Shape enforced by the service | Shape explained in words |
|---|---|---|
| Ergo 1.0 | 0 of 4 | 8 of 8 |
| Mistral Large 3 | 0 of 4 | 8 of 8 |
| Nemotron 3 Super | 0 of 4 | 8 of 8 |
| GPT-OSS 120B | 0 of 4 | 8 of 8 |

A model that misses often skips the tool and makes up the answer. Nova 2 Lite rejects the combination outright. So Varve asks for a shape in whichever way worked for that service. These are a few runs on one day, so test your own case. The [Model Compatibility](/varve/guides/model-compatibility/) page has the rest, and you can run the checks yourself.

## What it leaves to you

Varve makes one call each time you ask. It doesn't run tools on its own, retry, or remember a conversation. Those choices belong to your application, or to a framework built on top. When you want to save a conversation, `varve-jackson` writes it as JSON and reads it back.

## Try it

Varve needs Java 25. Add the module for your vendor, such as `varve-anthropic`, and if you use Spring Boot, the starter sets up your providers from configuration. [Getting Started](/varve/guides/getting-started/) goes from a first question to a working tool.

It's young: until 1.0, a new minor version may change the API. If you try it, [tell me what breaks](https://github.com/jwcarman/varve/issues).
