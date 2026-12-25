---
title: "Pawl 0.2.0: every command tells you what it did"
description: "In Pawl 0.2.0, telling a state machine something gives you back its new state and what happened, and replies say why they weren't used."
date: 2026-12-25T15:50:00Z
kind: note
projects: [pawl]
---

In the first release of [Pawl](/projects/#pawl), sending a command to a state machine got you one of two words back: accepted or ignored. If you wanted to know what had changed, you had to go and read it. In 0.2.0, the answer comes with the call.

## See what your command did

`tell` now returns the state your command led to, and the events it added:

```java
TellOutcome<State, Event> outcome =
    purchases.tell("p-1", new Command.RequestPurchase(chair));

outcome.state();  // where the purchase is now
outcome.events(); // what this command made happen
```

That saves you a read. It also closes a gap: if you read the state afterwards, somebody else's command could have changed it first. An outcome only ever describes yours.

If you call `tell` inside your own transaction, remember that nothing in the outcome is saved until you commit.

## Tell people the right thing

Say a manager clicks "approve" in an email. There are three ways that can go, and `reply` now has an outcome for each:

```java
return switch (purchases.reply(
    purchaseId, taskId, new Command.Approve())) {
  case ReplyOutcome.Accepted(_, _) -> "Approved, thank you.";
  case ReplyOutcome.Ignored(_) -> "This no longer needs an answer.";
  case ReplyOutcome.NotWaiting() -> "This was already settled.";
};
```

`Ignored` means your rules had no use for the answer, and the task goes on waiting for one they can use. `NotWaiting` means no such task is waiting: the reply is late, it's a repeat, or the task isn't one this purchase has. In 0.1.0, both came back as `IGNORED`.

The outcomes are sealed types, so the compiler makes sure your `switch` covers them all.

## Fewer trips to Postgres

Pawl now saves a new state machine and its first event in one statement. Its worker also looks for tasks only after a change that leaves one to perform.

## Upgrading

`Receipt` is gone, so code that used it won't compile until you change it. Replace `receipt == Receipt.ACCEPTED` with `outcome instanceof TellOutcome.Accepted`, or with a `switch`. For a reply, use `ReplyOutcome`.

The tables are the same as in 0.1.0, so your existing data carries on. The full notes are on the [0.2.0 release](https://github.com/jwcarman/pawl/releases/tag/0.2.0).
