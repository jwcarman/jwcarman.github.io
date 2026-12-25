---
title: "codec 0.12.0: encrypt everything in one line"
description: "codec 0.11.0 and 0.12.0 fix polymorphic values that couldn't be read back, update libraries with critical advisories, and add transforms to a whole factory."
date: 2026-12-25T10:57:00Z
kind: note
projects: [codec]
---

[codec](/projects/#codec) 0.11.0 and 0.12.0 came out on the same day. One fixes a bug that could leave you with data you can't read, and the other lets you compress or encrypt everything a factory creates. This note covers both releases.

## Two reasons to upgrade

**Polymorphic values inside a generic type couldn't be read back.** Say `Shape` is an interface with `@JsonTypeInfo`, and you encode a `List<Shape>`. The Jackson modules left out which kind of `Shape` each element was, so decoding failed with an `InvalidPayloadException`. A `Shape` on its own was fine. 0.11.0 fixes what codec writes, but it can't restore a type that was never saved, so check anything you've already stored this way.

**Some libraries had published security advisories.** 0.11.0 updates Jackson, `lz4-java`, and `kafka-clients`, and three of the `kafka-clients` advisories were critical. One gap remains: `kafka-clients` still brings in `snappy-java` 1.1.10.7, which has four advisories of its own. codec doesn't use it, but if you compress Kafka records with snappy, declare 1.1.10.9 or later yourself.

## Transform every codec at once

You could already add compression or encryption to one codec with `andThen`. In 0.12.0, a `CodecFactory` has `andThen` too, and it applies to every codec the factory creates:

```java
CodecFactory codecs =
    new JacksonCodecFactory(mapper).andThen(new GzipCodec()).andThen(envelope);
```

Encoding writes JSON, compresses it, and then encrypts it. Decoding reverses the steps.

In Spring Boot, a `CodecFactoryCustomizer` bean does the same to the auto-configured factory, whichever backend you use:

```java
@Bean
CodecFactoryCustomizer compressedAndEncrypted(EnvelopeCodec envelope) {
  return codecs -> codecs.andThen(new GzipCodec()).andThen(envelope);
}
```

That covers everything that uses the `CodecFactory` bean, caches included, so plan for the data you've already stored without it. To transform only some of your data, leave the bean alone and call `andThen` where you need it.

## Upgrading from 0.10.0

- **`TypeRef` moved:** codec now uses the one from [Specular](/projects/#specular). Replace `org.jwcarman.codec.TypeRef` with `org.jwcarman.specular.TypeRef`, and `getType()` with `type()`. The other methods kept their names.
- **Inject `CodecFactory`:** the Spring Boot beans are no longer declared as `JacksonCodecFactory`, `GsonCodecFactory`, and so on, because a customizer may return something else.
- **Jackson writes the declared type:** if a value is a subclass that Jackson has no type information for, the fields that subclass adds are no longer written. They were already lost on reading.

If you use Fory, read [its guide](/codec/guides/fory/) too. The order you register classes in is part of the stored format, and the guide now shows how to give each class a fixed number.

The full notes are on the [0.11.0](https://github.com/jwcarman/codec/releases/tag/0.11.0) and [0.12.0](https://github.com/jwcarman/codec/releases/tag/0.12.0) releases.
