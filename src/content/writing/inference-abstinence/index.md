---
title: "Abstinence Is the Best Policy"
subtitle: "Teams optimize an inference call before asking whether it should exist, and the numbers that would prove it removable get booked as savings."
description: "Before you route, cache, or trim, ask whether the LLM call should exist. Your cache hits, output set, and eval history may already say it can go."
date: 2026-12-23T13:32:00Z
---

Read the cost playbooks aimed at technology leaders and they start with the model already in place. [CIO.com's tokenomics guide](https://www.cio.com/article/4184596/tokenomics-in-enterprise-ai.html) starts with workload segmentation, [Morph's five levers](https://www.morphllm.com/llm-cost-optimization) start with routing, and [AWS's well-architected guidance](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentcost02.html) matches the model to the task. When OpenAI does tell developers not to default to an LLM, it is [the seventh of seven principles](https://developers.openai.com/api/docs/guides/latency-optimization), in a guide about latency.

Those levers work. The trouble is where the list begins, because by the time you are segmenting, routing, and caching, the most important question has already been answered by default:

Should this inference call exist at all?

Abstinence-only programs are the obvious rebuttal to the title. A federal evaluation of four of them [found no effect](https://eric.ed.gov/?id=ED496286) on whether participants abstained, and those programs offered abstinence as the only option. This hierarchy offers it as the first of five, and every lever on those playbooks stays in your hands. The argument here is about order. When a team pulls the cheaper levers before it asks the first question, the evidence that a call can be removed shows up in the team's own telemetry, and the team books it as savings. The bill is also the smaller part of what removal saves. Delete a call and its eval suite, its prompt-injection surface, and every model migration its provider would have forced on it go too.

The clearest way to show that is to follow one call through a year.

---

## The changelog of a call that should not exist

This call is a composite. I assembled it from patterns; it is not any one client's system, and every step in it is a decision I would have signed off on at the time.

A team builds an intake service. Records arrive from partners as free text, a few sentences describing a shipment or a claim. Each one has to land in one of six statuses so downstream code knows what to do with it. Nobody has written down how text maps to status, because nobody knows yet.

**Launch.** They put a model on it, and that is the right call. The inputs are messy, the mapping is unwritten, and running inference against real traffic is the fastest way to find out what the mapping is. LLM-first is a legitimate discovery tool. Any version of this argument that forbids it deserves to lose.

**Prompt caching.** The system prompt carries the six status definitions and a page of examples, so the team turns on provider prompt caching. The hit rate is excellent, and it means less than it looks like it means. Prompt caching stores the input prefix and still runs the model; Anthropic's documentation says it ["has no effect on output token generation."](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) A high prefix hit rate tells you the prompt is stable. It tells you nothing about whether the answer is.

**Routing.** Sorting text into six buckets is not frontier work, so the call moves to a small, cheap model, exactly the move the usual routing advice recommends: send the work to the cheapest model that clears the bar. Cost drops. Quality holds.

**Response cache.** Partners resend the same records, so the team puts an exact-match response cache in the gateway. [Cloudflare's AI Gateway](https://developers.cloudflare.com/ai-gateway/features/caching/) marks each response HIT or MISS, and the hits keep climbing. In the same quarter, the largest partner replaces its free-text field with a dropdown, and most of the "free text" becomes one of a dozen fixed strings. Nobody tells the intake team, so the only place the change shows up is the cache.

**Evals.** Quality matters, so the team builds an eval set: a few hundred real inputs, each labeled by someone who knows the business, rerun on every prompt or model change. Over the year the outputs settle into exactly the six statuses, and the eval set stops failing.

**Budget review.** The call costs a fraction of what it cost at launch. The cache hit rate sits on the savings slide. The line item looks reasonable, and the review moves on.

Six entries, each defensible. At no point did anyone ask the first question a second time.

---

## Read it backward

The response cache is answering most requests without the model. Read the hit rate carefully, because it says exactly one thing: the inputs repeat. On a hit the model never runs, so the cache cannot tell you whether the model would have given the same answer twice. It serves whatever it stored first. The freight-forwarding case below is the warning: re-running the same lead in that step could return a different domain, and a cache in front of it would have frozen one arbitrary answer behind an excellent hit rate. What a response cache does prove is that the input space is small and recurring, which is the first thing a lookup table needs. A prefix hit rate does not prove even that much, and anyone who cites one as a deletion signal will lose the room to the first engineer who has read the docs.

The output is a fixed answer set of six values, so the answers are enumerable. A fixed answer set over a mostly fixed input set is a mapping, and the dropdown made most of the input fixed.

The eval set supplies the reading the cache cannot. A few hundred labeled inputs that have stopped failing say the answer is stable and correct, which repetition alone never shows. The eval set is also that mapping written down by people who know the business, plus the test oracle you would need to swap the model out safely. The team built the replacement's spec and its test suite and filed both under quality.

Any one of these readings on its own proves little. Repeated inputs with unstable answers describe a call that needs better evals. A small answer set over endless novel inputs describes a classifier doing real work. Recurring inputs, an enumerable answer set, and an eval set that has stopped failing, taken together, describe a function the team has already specified and tested.

None of this was hidden. It sat in the dashboards that the optimization work created, and it got read as performance. AWS's well-architected guidance shows the reflex in writing: track "cost-per-correct-response, token consumption, cache hit rate, and cascade escalation rate" per model tier, and feed them ["back into routing, caching, and customization decisions."](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentcost02.html) Deletion is not on the list.

This is a reading you can take on Monday. For each production call, pull its response-cache hit rate, count the distinct outputs it has returned, and check how many reruns in a row its eval set has passed. A call with a high hit rate, a short and unchanging list of outputs, and a long clean eval streak is a deletion candidate, and the list of them belongs in front of whoever owns the gateway.

Removal here is unglamorous. Promote the cache to a table, checked entry by entry against the eval set's labels, with an invalidation rule for the day a partner changes its form. Map the dropdown values in ordinary code. Keep the model only for the residue of genuinely free text, which is the job [Where the Machine Belongs](https://jwcarman.org/writing/where-the-machine-belongs/) gives it: "a translator standing at the front door, not an agent roaming the building." That piece makes the case for "If you can write it down, write it down" in full, and I won't re-argue it here. The narrower point is that the team could have written it down months earlier, and its own telemetry said so.

I could not find a public case where a climbing cache hit rate or a clean eval streak is what exposed a removable call. The public cases I can find started with a failure. One team running outbound sales for freight forwarders [replaced an LLM-plus-search step with a lookup](https://dev.to/ataakkyn/replacing-an-llm-with-a-lookup-198l) after its outreach started reaching the wrong companies and re-running a lead could change the domain; website completeness rose from 34 to 81 percent and the step's model cost went to zero. Microsoft's ISE team, evaluating on synthetic shift logs rather than real operational data, [found that a single summarization prompt](https://devblogs.microsoft.com/microsoft-frontier-company-engineering/separating-deterministic-extraction-from-ai-inference/) produced valid JSON every time and met the data contract none of the time; a redesign that copied deterministic fields from source, with no model permitted, took schema compliance to 47 percent, and fixing how the pipeline recorded empty sections took it to 100, where it held when they switched models. The model kept only the judgment calls. Both teams were looking at a failure when they found out.

---

## The order is the argument

Here is the order I use:

1. **Eliminate** inference where traditional computation can solve the problem.
2. **Avoid repeats** through caching, indexing, materialization, or reuse.
3. **Constrain** inference to the ambiguous or probabilistic portion of the problem.
4. **Reduce** inference by minimizing context, turns, and generated output.
5. **Optimize** what remains through model selection, routing, batching, quantization, and the rest of the cost toolkit.

None of these levels is new, and neither is the shape. Safety engineers settled this ordering decades ago. [NIOSH's hierarchy of controls](https://www.cdc.gov/niosh/hierarchy-of-controls/about/index.html) puts elimination first in "a preferred order of actions," because the top controls work "without significant human interaction." Read "human interaction" as "a probabilistic step" and the reasoning carries over unchanged. Anthropic's [guidance for building agents](https://www.anthropic.com/research/building-effective-agents) recommends "finding the simplest solution possible, and only increasing complexity when needed," which "might mean not building agentic systems at all." OpenAI's latency guide puts it bluntly: "Use application code when you already know the answer."

What the order adds is a rule about evidence. The lower levels are where you learn things about the call. A response cache measures how often the same input comes back. Evals measure whether the answer is stable. Routing measures how little model the task needs. Each of those is a reading that bears on a higher level's question, and the order tells you to carry it up the stack. Pull level 5, read the result as level 5 news, and you get the changelog, a call that gets cheaper every quarter while the case for deleting it piles up in plain sight, with nowhere to go.

---

## The router's first route

Whoever owns the routing layer owns the economics. This piece adds one route to that layer, and it goes first.

A router classifies a request and sends it to the cheapest model that clears the bar. Sometimes the cheapest model that clears the bar is no model. Call that the **null route**: a rule that sends the request to a table, a parser, a rules check, or a plain function, by policy, before any model is selected.

One published pattern is cache-before-route. Redis's [router guidance](https://redis.io/blog/llm-router-architecture-best-practices/) puts the cache in front of the router, so that on a hit "no routing and no LLM call happens at all." That is a null route backed by a learned table, though a semantic match still runs an embedding model on every request. The extension is to let the router send traffic to deterministic code on purpose, and to let the response cache's hit pattern tell you which traffic to send. The selector has to be deterministic too: an exact key, a field that is present, a value from the dropdown's enum. If deciding that a request is deterministic traffic takes embeddings or a model, the inference has only moved. Part of this already ships: vLLM Semantic Router's [fast_response plugin](https://vllm-sr.ai/docs/tutorials/plugin/fast-response/) answers a matched request with a configured message, and its docs say "No model is called." That message is fixed text. I have not found a gateway that offers a route to a table, a parser, or a function as a named feature. The router is where it belongs, because the router already sees every request and already makes the decision.

---

## When the LLM call should exist

Often the honest answer to the first question is yes.

Launch was correct in the changelog, and it would be correct again. When you don't know the shape of the inputs, inference is how you learn it. The discipline is to ask again every time you pull a lever, because every lever hands you new evidence.

The level 1 test also has to count what the replacement costs to own. Rules engines sprawl. Parsers rot the first time a partner changes format. Someone maintains that code for as long as it runs. If the mapping in the changelog drifted every week, the table would be the liability and the model would be earning its keep. Where the Machine Belongs names the exception precisely: "'Too expensive to encode' is a real exception. 'I didn't feel like encoding it' is not." A call that passes that test belongs, and levels 2 through 5 are the right tools for running it well.

The cheapest place to spend tokens on a deterministic problem is at build time. Have the model write the table or the parser once, and in that piece's words, "you've paid for the tokens exactly once." It is the same restraint I argued for in [Prompting Wasn't Enough](https://medium.com/@TheWarOnBugs/prompting-wasnt-enough-fb758f4b1ff0), aimed at a different temptation: most teams don't need a model of their own, and probably don't need fine-tuning.

---

## What a price cut does not touch

The token bill is the cost the playbooks chase. The other costs of a call are not priced per token. OpenAI's own [eval guidance](https://developers.openai.com/api/docs/guides/evaluation-best-practices) says model variability makes "traditional software testing methods insufficient." OWASP's 2026 list says of prompt injection that ["no reliable prevention mechanism exists today."](https://genai.owasp.org/llm2026/llm012026-prompt-injection/) And hosted providers retire models on a schedule, with [Anthropic](https://platform.claude.com/docs/en/about-claude/model-deprecations) promising at least 60 days' notice for publicly released models and [OpenAI](https://developers.openai.com/api/docs/deprecations) at least six months for generally available models, after which the call fails and someone re-tests the replacement. Pinning open weights on your own hardware trades the deprecation notice for owning the serving stack, which is a cost of its own. A deleted call carries none of it.

Every lever on the standard list makes a call cheaper. Removing the call is the only move that also retires its eval suite, its injection surface, and its next forced migration or the serving stack you run to avoid one. Ask the question at launch. Ask it again at every lever, with that lever's numbers in hand.

Should this inference call exist at all?

The optimal token budget for a problem that does not require a model is zero.
