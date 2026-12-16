---
title: "bulla 0.3.3: sweep again before you drop an old key"
description: A fix for the Hibernate refresh sweep, which could skip rows while other rows were being deleted. If you swept with 0.3.0 or 0.3.2, sweep again before you drop an old key.
date: 2026-12-16T14:18:00Z
kind: note
projects: [bulla]
---

[bulla](/projects/#bulla) is envelope encryption for Java that lets you change algorithms, keys, and KMS backends by configuration, without re-encrypting your data. When you rotate a key, the refresh sweep in `bulla-hibernate` walks your rows and reseals each value under the new key. Once a sweep comes back clean, you can drop the old one.

0.3.3 fixes a way that sweep could finish and still miss a row.

## What went wrong

Each batch started at an offset into the rows, in id order. If a row an earlier batch had already read was deleted while the sweep ran, every later row moved up one place, and the row sitting on the boundary between two batches was never read. It stayed sealed under the old key, and no batch counted it. The sweep still finished. Drop the old key after that, and the value in that row stops opening.

Each batch now starts after the last id the batch before it read, so rows added or deleted in the meantime can't shift it.

## What you need to do

If you ran a sweep with 0.3.0 or 0.3.2 while rows were being deleted, it may have missed rows. Upgrade to 0.3.3 and sweep again before you drop an old key.

The fix changes the API, which is unusual for a patch release. I did it on purpose: there's no safe way to use the offset form. `refresh(em, entity, offset, limit)` becomes `refresh(em, entity, limit)` for the first batch and `refresh(em, entity, after, limit)` for each one after it. Instead of an offset, a batch now gives you `after()`, the id of the last row it read:

```java
var batch = transactions.execute(tx -> sealed.refresh(em, Customer.class, 500));
while (batch.after().isPresent()) {
  var after = batch.after().get();
  batch = transactions.execute(tx -> sealed.refresh(em, Customer.class, after, 500));
}
```

The [Hibernate guide](https://jwcarman.org/bulla/hibernate/) now spells out the rule: sweep every tenant, and drop an old key only after a sweep reports no `blocked` values and no `refused()` rows.

The full notes are on the [0.3.3 release](https://github.com/jwcarman/bulla/releases/tag/0.3.3).
