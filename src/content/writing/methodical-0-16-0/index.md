---
title: "methodical 0.16.0: Java methods that explain themselves"
description: "methodical can now describe a Java method as JSON Schema, check each call against that schema, and tell the caller exactly what to fix."
date: 2026-12-31T13:40:00Z
kind: note
projects: [methodical]
---

Say you want an AI model to call one of your Java methods. The model needs to know what to send, so you write a JSON Schema for it. Now you have two descriptions of the same method, and one day somebody changes the method and forgets the schema.

[methodical](/projects/#methodical) now writes the schema for you, from the method itself. Most of this arrived in 0.15.0, which never got a note of its own, and 0.16.0 rounds it out, so this note covers both.

## First, what methodical does

methodical calls Java methods for you. Give it a method and some JSON, a map, or a request type of your own, and it works out the arguments and makes the call. It's the part that tool servers, RPC endpoints, and command buses all end up writing for themselves. It's a plain Java library, with no framework required.

## Your method is the schema

Here's a method with the annotations you might already have on it:

```java
public String forecast(
    @Schema(description = "City name") @Size(max = 80) String city,
    @Schema(description = "How many days ahead") @Min(1) @Max(14) int days,
    Optional<Units> units) {
  // ...
}
```

Tell methodical which annotations to read, then ask it to describe the method:

```java
var json = new Jackson3ParameterResolver(mapper);

var types = JsonSchemas.builder(mapper)
    .annotations(new JakartaValidationAnnotations())
    .annotations(new OpenApiAnnotations())
    .build();
var schemas = MethodSchemas.create(types);

var invoker = MethodInvoker.builder(method, weather, JsonNode.class)
    .resolver(json)
    .requireValues()
    .interceptorFactory(SchemaValidation.of(schemas, json))
    .build();

schemas.parameters(invoker, json);
```

You get this back:

```json
{
  "type": "object",
  "properties": {
    "city": {
      "type": "string",
      "maxLength": 80,
      "description": "City name"
    },
    "days": {
      "type": "integer",
      "minimum": 1,
      "maximum": 14,
      "description": "How many days ahead"
    },
    "units": {
      "anyOf": [
        { "type": "string", "enum": ["METRIC", "IMPERIAL"] },
        { "type": "null" }
      ]
    }
  },
  "required": ["city", "days"]
}
```

The schema comes from the same object that makes the call, so the two agree on names, types, and what's required. If your application supplies a parameter itself, such as a request id, the schema leaves it out. methodical can describe what a method returns, too.

## Errors a caller can act on

The `SchemaValidation` line above checks each call against that same schema before your method runs. Ask for a 30-day forecast, and the caller hears this:

```text
Argument of Weather.forecast breaks its schema:
/days: must have a maximum value of 14
```

It lists every problem at once, and says where each one is. That's something a person can fix, and something a model can use to try again.

## It won't promise what it can't check

JSON Schema has no way to say "a date in the past". So if you put `@Past` on a parameter, methodical refuses to describe the method, and names the constraint:

```text
Cannot describe parameter 'd': @Past has no equivalent in the JSON Schema
of this type, so nothing would enforce it
```

Leaving it out quietly would make the schema look stricter than it is. If something else enforces your constraints, you can say so, and methodical leaves out the ones it can't express.

## New in 0.16.0: bring your own annotation

Teaching methodical an annotation of your own used to take three methods, and each saw only some of the places it could appear. Now there's one, so a lambda will do:

```java
.annotations((element, schema) -> {
  Unit unit = element.getAnnotation(Unit.class);
  if (unit != null) {
    schema.put("x-unit", unit.value());
  }
})
```

Put `@Unit("km/h")` on a parameter, a field, a getter, or a type inside a list, and it ends up in the schema.

0.16.0 also reads more of the annotations you already have:

- **Jackson's `@JsonPropertyDescription`** now describes a method parameter, as it does a field.
- **`@Schema` on a method** describes its result.
- **When two annotations set a limit,** the tighter one wins, whichever library you registered first.

## Before you upgrade

- **From 0.15:** if you wrote your own `AnnotationLibrary`, move its code into the new `describe` method. The [upgrade guide](/methodical/guides/upgrading/) says how. Otherwise, you may see tighter limits or new descriptions in your schemas.
- **From 0.14 or earlier:** 0.15.0 changed more, including the exceptions you catch and how you register Jakarta Validation. The same guide goes through it.

The schemas are in `methodical-schema`, and the checking is in `methodical-schema-validation`. The [JSON Schema guide](/methodical/guides/json-schema/) has the details, and the full notes are on the [0.16.0 release](https://github.com/jwcarman/methodical/releases/tag/0.16.0).
