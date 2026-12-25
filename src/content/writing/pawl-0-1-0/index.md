---
title: "Pawl is out: durable state machines in the Postgres you already have"
description: "Pawl keeps an order, an approval, or an import moving through crashes, retries, and people who take a week to answer, with nothing else to run."
date: 2026-12-25T10:57:00Z
kind: note
projects: [pawl]
---

Somebody asks for a chair. Their manager has to approve it, and then the chair gets ordered. It's a simple process, until the manager takes a week to answer, the supplier is down, and the server restarts twice along the way.

[Pawl](/projects/#pawl) is a Java library for processes like that one. It keeps them in your application's own Postgres database, and 0.1.0, the first release, is on Maven Central.

## What's in a name?

A pawl is the little catch that stops a ratchet from slipping backwards. This one does the same for your process: each step is saved along with the work it calls for, and a crash never undoes it.

## The rules are plain functions

You write a state machine as two functions. `decide` takes a command and says what happened and what needs doing next. `apply` says which state that leads to. Here's a purchase nobody has asked for yet:

```java
record New() implements State {
  @Override
  public Decision<Event, Task> decide(Command command, Instant now) {
    return command instanceof Command.RequestPurchase(Item item)
        ? happened(new Event.PurchaseRequested(item))
            .perform(new Task.AskManager(item))
        : ignore();
  }

  @Override
  public State apply(Event event) {
    return event instanceof Event.PurchaseRequested(Item item)
        ? new Waiting(item)
        : unexpected(event);
  }
}
```

There's no mail, database, or clock in there. Pawl saves the event and the task in one transaction, and then your task handler does the work.

## Tasks that finish, or tell you they didn't

Pawl retries a failed task, waiting longer each time, until it works, runs out of attempts, or runs out of time. If it gives up, it asks you what to tell your state machine, so the rules decide what happens next.

A task can also ask a question and wait for the answer:

```java
case Task.AskManager(Item item) -> {
  mail.askToApprove(
      item.manager(), item, context.instanceId(), context.taskId());
  yield TaskOutcome.awaitReply();
}
```

While it waits, it's a row in a table, not a thread. When the manager answers, you pass the reply to Pawl with those two ids. If nobody answers in time, your rules decide what silence means.

Pawl performs each task *at least* once. A server can do the work and die before saying so, which means the task runs again. The task id is the same on every attempt, so give it to the other service as an idempotency key.

## Nothing else to run

There's no server, broker, or scheduler to set up. Pawl adds three tables to your database and joins your transactions, so your own change and the state machine's step are saved together, or not at all. Run as many copies of your application as you like, and they share the work.

## Test a ten-day wait in milliseconds

The rules take a state, a command, and the time, so a test can move the clock itself:

```java
@Test
void a_purchase_nobody_answers_is_denied() {
  purchases
      .given().command(new Command.RequestPurchase(CHAIR))
      .when().timePasses(Duration.ofDays(10))
      .then().expectState(new State.Denied(CHAIR, "nobody answered"));
}
```

That runs without a database. The fixture comes with `pawl-test`.

## Also in 0.1.0

- **A Spring Boot starter** that sets up Pawl on your database and creates its tables.
- **Compression and encryption** for saved states, events, and tasks, through [codec](/projects/#codec).
- **Metrics and traces** through Micrometer. A task belongs to the trace that asked for it, even after a restart or on another server.
- **Native images:** the starter registers the types your state machines save.

## Try it, then kill it

[pawl-example](https://github.com/jwcarman/pawl/tree/main/pawl-example) is the chair purchase as an application you can run. Approve a chair, kill the application with `kill -9` while it's ordering, and start it again. The order still goes through, and the supplier sees the same idempotency key on every attempt.

Pawl needs Java 25 and Postgres. It's also young: until 1.0, a new minor version may change the API and the tables, and may not carry your existing data along. [Getting Started](/pawl/guides/getting-started/) builds the whole purchase approval, from the rules up.
