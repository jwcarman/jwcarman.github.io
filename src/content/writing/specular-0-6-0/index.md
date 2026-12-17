---
title: "specular 0.6.0: nothing to bring along but the JDK"
description: specular drops its last runtime dependency, and its assignability checks now give exactly javac's answer.
date: 2026-12-17T03:11:00Z
kind: note
projects: [specular]
---

An hour after [0.5.0](/writing/specular-0-5-0/), [specular](/projects/#specular) 0.6.0 is out. It's a building block, a library other libraries build on, and two changes in this release matter most for that job.

## No runtime dependencies

Apache Commons Lang is gone. specular now needs only `java.base`, so adding it to your library adds nothing else to your users' class path. The public API doesn't change. If your code used Commons Lang and was getting it through specular, declare it yourself.

## Assignability, the way javac sees it

`isAssignableFrom` and `isAssignableTo` now answer `true` exactly when javac compiles `Target x = source;`, with or without an unchecked warning. A test holds them to javac's verdict on 6,084 pairs of types.

Two kinds of answer change. A type variable inside a type argument now stands for one fixed, unknown type, as it already did on its own:

```java
class Box<N extends Number> {
  List<N> values;
}

TypeRef<?> listOfN = TypeRef.fieldType(Box.class.getDeclaredField("values"));
listOfN.isAssignableFrom(new TypeRef<List<Integer>>() {});  // false
```

Before 0.6.0, that variable matched anything, so the answer was `true`. And a generic array such as `List<String>[]` is now assignable to `Cloneable` and `Serializable`, as every array is.

The full notes are on the [0.6.0 release](https://github.com/jwcarman/specular/releases/tag/0.6.0).
