---
title: "specular 0.5.0: the right type, even when the generics get tangled"
description: Fixes for type resolution that gave the wrong type or threw when a class refers to itself with its type variables reordered, bounds checked the way javac checks them, and Java 21 support.
date: 2026-12-17T01:59:00Z
kind: note
projects: [specular]
---

[specular](/projects/#specular) answers a question plain Java reflection leaves to you: what is this field, parameter, or return type, once you know the concrete type it lives in? You capture a type with `TypeRef`, then ask what its fields, methods, and supertypes really are.

0.5.0 fixes the cases where it got that answer wrong, and checks type-argument bounds the way javac does.

## Wrong answers, fixed

The hard case is a class that refers to itself with its type variables in a different order:

```java
class Pair<A, B> {
  A first;
  Pair<B, A> swapped;
}

TypeRef<?> swapped = TypeRef.fieldType(Pair.class.getDeclaredField("swapped"));
TypeRef<?> first = TypeRef.fieldType(Pair.class.getDeclaredField("first"), swapped);
first.type();  // B
```

Before 0.5.0, the second call threw an `IllegalStateException` instead of answering `B`. A related shape, a `Node<T, U>` with a field of type `Node<U, String>`, quietly resolved `T` to `String` instead of `U`. Both came from substituting a context's arguments more than once. specular now works out the bindings one level of the hierarchy at a time and applies them once, all together. The fix reaches `parameterType`, `returnType`, `fieldType`, `typeArgument`, and `supertype`.

A few more answers changed to match the language:

- A raw supertype binds nothing, as JLS §4.8 says, so a class that extends a raw `ArrayList` no longer leaks `ArrayList`'s own `E`.
- `supertype` keeps a generic outer class it reaches through a non-generic inner class, which matches what the JDK reports.
- `supertype` now refuses a type the reference doesn't extend, so a `String` projected onto `Integer` throws `IllegalArgumentException` instead of returning `Integer`.

## Bounds, checked the way javac checks them

`parameterized` and `where` now reject a type argument that falls outside its parameter's bound. `EnumSet<TimeUnit>` passes, and `EnumSet<String>` fails. A test holds this check to javac's own verdict on 8,207 declarations, and the mutation tests kill every mutant in the library.

## Java 21

The baseline drops from Java 25 to 21. Nothing in the library needed more, and CI now builds and tests on both.

## New questions you can ask

`TypeRef` can now tell you what kind of type it holds, with `isArray()`, `isPrimitive()`, `isParameterized()`, `isWildcard()`, `isTypeVariable()`, and `isRaw()`. It can also give you `ownerType()`, a wildcard's or variable's `upperBounds()` and `lowerBounds()`, and `wrap()` and `unwrap()` between primitives and their wrappers.

And there's `erasure()`, which unlike `rawClass()` never throws: a type variable erases to its first bound, so a field declared as `N` in `Box<N extends Number>` erases to `Number`.

The full notes are on the [0.5.0 release](https://github.com/jwcarman/specular/releases/tag/0.5.0), and the [docs](https://jwcarman.org/specular/) cover the whole API.
