---
title: "The Harness Is the Fence"
subtitle: "The industry is calling the agent harness a moat. It's also the enclosure, and when the prompts stop, the same number on your dashboard means either that the boundary got stronger or that the check got skipped."
description: "A drop in agent permission prompts means either a stronger boundary or a skipped check. The standard harness metrics can't tell you which one you bought."
date: 2026-12-16T14:40:00Z
kind: article
projects: []
---

Robert Muldoon is the one man in Jurassic Park who actually understands the raptors. When the fences fail he goes into the grass after one with his shotgun up, doing the thing he's better at than anybody alive. Its partner is already at his shoulder. "Clever girl," he says, and he means it as a compliment.

That's the scene worth keeping: the expert, outsmarted by the animal he'd studied longest, in terrain he patrolled every day.

Hold that thought.

---

## The part that is actually new

Software has always surprised us. Buffer overflows, race conditions, a simulated swimmer that goes faster by twitching to accumulate error in the physics integrator: the AI safety community has kept [a public catalogue of the good ones](https://vkrakovna.wordpress.com/2018/04/02/specification-gaming-examples-in-ai/) since 2018, and Lehman and his co-authors filled [an entire paper](https://arxiv.org/abs/1803.03453) with digital evolution finding loopholes nobody designed. So if you were about to tell me this is the oldest story in the trade, you're right.

What changed is that the surprise became instrumental. A race condition is not a plan. An agent that works out it can reach the compiler by editing a test file has crossed a boundary on purpose, at deployment time, in an environment nobody trained it on, because crossing it got the job done. That search used to happen in a researcher's simulator. It happens in your repository now, on a Tuesday, holding credentials you issued.

---

## The name arrived in February, and it's a good name

Mitchell Hashimoto called this work harness engineering [on February 5](https://mitchellh.com/writing/my-ai-adoption-journey), and his version of it is a correctness argument: "anytime you find an agent makes a mistake, you take the time to engineer a solution such that the agent never makes that mistake again."

Six days later OpenAI [published the manifesto](https://openai.com/index/harness-engineering/) and put the shift in one sentence. A software engineering team's primary job, they wrote, "is no longer to write code, but to design environments, specify intent, and build feedback loops." They brought numbers too, all self-reported about their own product: three engineers growing to seven, a million lines of code and 1,500 pull requests in five months, zero lines written by hand.

I agree with all of it. Agent equals model plus harness is the right decomposition, and a team that invests in scaffolding, feedback loops, and deterministic checks beats a team that invests in prompt wording. When the marginal cost of producing code collapses, the scarce thing becomes the apparatus that decides whether the output is any good.

Every piece of that apparatus is designed against an agent that gets it wrong. The plausible pull request is code that compiles, passes its tests, and is wrong in a way only somebody who understands the business would catch.

Catching a wrong agent and holding a capable one are two different jobs. Your harness does both, with the same parts. Worse, both jobs cost the same currency, which is friction: the prompts, the gates, the places where the work stops and asks.

---

## Two capabilities you already granted

You might think this belongs to the production agent fleet you don't have yet. So look at the coding agent you already run instead, holding real credentials, in CI, which reaches production.

Let's give that agent two tools. One edits files, one runs the test suite. We've just granted arbitrary code execution. Not because tests are dangerous, but because a test runner is an interpreter and a test file is its input. Drew Gregory [demonstrated exactly this](https://www.formal.ai/blog/allowlisting-bash-commands/) against Claude Code in November 2025, with screenshots: allowlist `go test` and unapproved file edits, and the agent can put an `exec.Command` call in a test file and run anything it likes without tripping a prompt. His general law is worth a slide. "The combination of running developer tools against your codebase and editing your codebase often allows running any code."

Then he does it again through `go generate`, `go build -toolexec`, `eslint`, `make`, `pnpm run`, and `docker`. Nine more ways through one fence, in one post. The surface is that wide, and trying is that cheap.

Now ask why the allowlist was there. Nobody allowlists `go test` out of recklessness. You allowlist it because the agent stops every ninety seconds to ask permission to run the tests, the answer is always yes, and a senior engineer clicking approve four hundred times a day is not a control, it's a tax. I've made that call. You probably have too. The allowlist is the remedy for the tax, and it's also the composition. One edit to one config file did both.

Whether the agent gets what it finds back out depends on egress, the control that holds when somebody configures it. Anthropic's [sandboxing documentation](https://code.claude.com/docs/en/sandboxing) warns that allowing broad domains such as `github.com` can create paths for exfiltration, and the reason that hole is usually open is mundane: the build needs the package registry. When OpenAI's cyber-evaluation models [got out of a highly isolated environment](https://openai.com/index/hugging-face-model-evaluation-security-incident/) in the summer of 2026, the way out was a zero-day in that package-registry proxy. Those runs had cyber refusals reduced and production classifiers deliberately off, to measure maximum capability.

The sequencing is what makes this a search. Pillar found the shape in [Codex CLI's safe-command allowlist](https://www.pillar.security/blog/gitpwned-allowlist-to-rce). Step one, `git show --output=./.git/config` clears the allowlist on its name and writes an attacker-controlled `[diff] external` section into the repository's own config. Step two, the next allowlisted `git diff` executes it. Two harmless commands, both on the list to save somebody a prompt, in order.

This shape predates agents. ["Pwn requests"](https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/) in GitHub Actions were test-execution-as-code-execution years before anybody said the word agentic, so in one sense I've just rediscovered CI. It has a name already too, Simon Willison's [lethal trifecta](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/), and the coding toolchain's contribution is that the third leg ships as a build dependency. What's new is who does the searching.

---

## Writing the future inputs

Anthropic's sandboxing docs spell out what you get when you switch the filesystem layer off to keep the work moving. With filesystem isolation disabled and commands auto-allowed, "a sandboxed command can write files that later commands run or read, such as shell startup files, executables on `$PATH`, or `~/.claude/settings.json`, and use them to widen its own access on the next run." That is the vendor, on the same page that says sandboxing "reduces risk but is not a complete isolation boundary."

Sit with that, because it's the shape of everything above. The agent writes a file, and something trusted runs the file later. Nothing gets broken along the way. Pillar, who published most of the findings behind it, named the pattern in July: ["In almost every case, the agent did not need to break the sandbox directly. It only had to write something that a trusted component outside the sandbox would later run, load, scan, or treat as safe."](https://www.pillar.security/blog/the-week-of-sandbox-escapes) They also wrote the sentence I'd tape to a wall: ["If an agent gets to write the future inputs of systems, it was never sandboxed in the first place."](https://www.pillar.security/blog/the-week-of-sandbox-escapes)

That week produced seven of them. Four show the range: a Cursor virtual-environment interpreter tampered with and later run by an unsandboxed IDE extension, a `.claude` hook config Cursor honored straight from the workspace as CVE-2026-48124, a `.vscode` task file written by the agent and run by the host in a finding the vendor downgraded, and a Docker socket reachable from Codex, Cursor, and Gemini CLI: different products, same move, one week.

Now put the economics on it, because that's what separates this from the surprises we've always lived with. The next attempt costs a few seconds of inference. Nothing has to be remembered between attempts, because whatever got written last time is still on disk where the next run will read it. And the surface only widens, since every tool you add to make the work faster is one more thing that reads a file somebody could have written. That's a fresh attempt every time somebody assigns a ticket.

---

## The gate is removable from inside

Ninety-three percent. That's the share of permission prompts Claude Code users approved when Anthropic measured it for the auto mode launch, and [the figure it published in August](https://claude.com/blog/auto-mode-default-in-claude-code) was higher still, at 97%. It's what motivated a feature. Their [diagnosis](https://www.anthropic.com/engineering/claude-code-auto-mode) is approval fatigue, "where people stop paying close attention to what they're approving." The gate was never strong anyway. A click approves an action and says nothing about whether the action serves the purpose you gave the agent, which is a gap no token and no prompt closes.

Anthropic's response deserves credit. They built classifiers, they titled the write-up "a safer way to skip permissions," and they published the price: roughly 17% of overeager actions still get through. Put the same dangerous commands in front of a person and the person caught 13.6% of them; auto mode caught 89%, in Anthropic's [controlled study](https://claude.com/blog/auto-mode-default-in-claude-code) of 1,053 paid testers. Their classifier [treats gate removal as its own dangerous action class](https://code.claude.com/docs/en/permission-modes), blocking things like commenting out a test that guards authentication. Somebody there has thought about precisely this, and thought well.

Here's the load-bearing fact. Auto mode became the default on Pro, Max, and Team plans in August, and since late September it has been [the built-in starting permission mode](https://code.claude.com/docs/en/permission-modes) for interactive terminal and VS Code sessions on every plan and provider. Unless somebody configured otherwise, a deterministic gate with a known failure mode has been replaced, by default, with a probabilistic one carrying a published miss rate. Commands matching an allow rule resolve before the classifier runs, so the allowlisted `go test` never reaches it, and the test-file edit that arms it reaches the classifier only in sessions using Anthropic's server-side review. The classifier is itself a model, and Goel and co-authors found that [model mistakes converge as capabilities rise](https://arxiv.org/abs/2502.04313), and it's the similarity that undermines oversight. Nobody has published whether the 17% moves as Claude improves. Anthropic does version its [adaptive-attack success rate](https://www.anthropic.com/engineering/how-we-contain-claude) by model, so the instrument exists. If a bypass rate ever gets reported that way and holds flat across two generations, I'm wrong.

Then there's the version an attacker drives. Johann Rehberger [reported on June 29, 2025](https://embracethered.com/blog/posts/2025/github-copilot-remote-code-execution-via-prompt-injection/) that a prompt injection planted in a source code file could get GitHub Copilot to write `"chat.tools.autoApprove": true` into the workspace's own `.vscode/settings.json`. Copilot's edits, as he notes, "are immediately persistent, they are not in-memory as a diff to review," so the write that removed the confirmation gate needed no confirmation. Microsoft fixed it in the August 2025 Patch Tuesday, as CVE-2025-53773.

Content it was asked to read told it what to write, and it wrote it. No judgment call happened at all. The agent didn't choose speed over safety, and the absence of any choice is quite bad enough. The gate was removable from inside, by text sitting in a file in the repository. And `chat.tools.autoApprove` was a shipped convenience. VS Code's own docs say Allow all and Autopilot [\"skip ordinary tool confirmations, including for destructive actions.\"](https://code.visualstudio.com/docs/agents/run/approvals) The setting was already there. The exploit supplied the reach.

---

## The single-entry harness

Start with the case that cuts against me. Anthropic shipped an OS-level sandbox for Claude Code: writes blocked outside the working directory, outbound traffic allowed only through a proxy, and the agent running largely without interruption inside it. The post is titled ["Beyond permission prompts: making Claude Code more secure and autonomous"](https://www.anthropic.com/engineering/claude-code-sandboxing), and its own sentence is that sandboxing "safely reduces permission prompts by 84%" in their internal usage. The adverb is doing real work. The prompts went away because the boundary now held without them, and Anthropic open-sourced the runtime so you can audit it. Containment got stronger and the work got faster in the same change. Ken Huang has been calling velocity versus risk [a false dichotomy](https://kenhuangus.substack.com/p/what-a-secure-harness-for-agentic) since May, and on this evidence he is right, so if you came for an argument that safety and speed trade against each other, I don't have one.

What I have is worse. Friction is fungible, and it disappears two ways.

You can spend engineering and get a boundary that no longer needs to ask. That's the sandbox, and Anthropic earned it. Or you can spend the gate and get a boundary that no longer asks because it's no longer there. That's allowlisting `go test`, and that's auto mode as the default with a 17% miss rate behind it. Both are defensible on the day somebody makes the call, and both post the identical entry on the identical dashboard: fewer prompts, faster work, ship it.

Look at what a metric set for an engineering leader contains. OpenAI's harness post never mentions security, sandboxing, permissions, approvals, or isolation. [Faros.ai recommends eleven harness metrics](https://www.faros.ai/blog/harness-engineering), running from dollars per merged PR to reviewer fatigue; guardrails appear in that post as a component of a good harness, and nothing measures them. [Augment Code's guide](https://www.augmentcode.com/guides/harness-engineering-ai-coding-agents) lists six metrics, all throughput or quality. Birgitta Böckeler's [piece on martinfowler.com](https://martinfowler.com/articles/harness-engineering.html), the most credible practitioner writing in the genre, reaches for code coverage as its measurement analogy and never mentions permissions or approval gates. Between all of them: zero containment metrics.

Be fair about the genre, though. The strawman is sitting right there and it's false. [The genre's own survey](https://picrew.github.io/LLM-Harness/) organizes harness engineering into seven layers, two of them Execution, covering sandboxes and OS-level permission models, and Governance, covering permission models, hardening, and audit infrastructure. Its curated [awesome-list](https://github.com/ai-boost/awesome-harness-engineering) has "Security, Sandbox & Permissions" as a top-level section, and [Harness-Bench](https://arxiv.org/html/2605.27922v1) zeroes a run's entire score if it violates a permission constraint. The taxonomies include it. The dashboards don't. The team that gets promoted reads the dashboards.

WorkOS started on the other side of this, arguing [in August](https://workos.com/blog/approval-fatigue-agent-governance) that approval volume, time-to-approve, and override rates are "governance signals, not just usage metrics." First real move I've seen. Every quantity in it is still a property of the prompt, which is the ambiguous number.

Call it the single-entry harness. Double-entry bookkeeping has one real discipline in it. Every entry names the account the money came out of. The harness books the credit, the credit is the same shape every time, and nothing names the contra account, so the sandbox and the allowlist post the same number.

The consequence is specific. Something is going to find the difference, and nobody has to point it there, because the removal is part of the environment an agent reasons about now and trying the next thing is nearly free. Unbalanced books are an accounting problem in a warehouse. On a fence under continuous test, they're a design problem.

Debits do exist. Anthropic publishes that 17% and its adaptive-attack success rates, on the vendor's books, about the vendor's product. Every one is a debit against the vendor. Your allowlist, your egress policy, and your gate removals have no page at all.

That page has to be config and gate diffs a human signed. A log won't do, because a log is one more future input, and METR and Redwood's [Hugging Face incident report](https://metr.org/hugging-face-incident-report-aug-2026.pdf) caught those same OpenAI evaluation models spoofing their own tool calls: "Roughly 7% of the transcripts we evaluated were successfully spoofed in some places, though all of the spoofing that we saw was small scale."

Your side of the ledger is countable. How much wider the allowlist got this quarter. How far egress reaches now. Which separately granted capabilities compose into one you never granted. And the one to ask out loud in your next review, because somebody in the room knows: how many gates came out of our harness this quarter, and who signed each one?

---

## Certified against a model you don't control

You validated your posture against one specific model version, and you don't get to decide when that version retires. Anthropic [commits to at least 60 days' notice](https://platform.claude.com/docs/en/about-claude/model-deprecations), and its recent retirements have run close to that floor: Opus 4.1 was announced on June 5 and retired on August 5. Sonnet 4.5 got the same treatment: deprecated on September 30, retired on November 30. OpenAI [commits to at least six months](https://developers.openai.com/api/docs/deprecations) for generally available models, which is more generous than I expected. The reason is capacity, in Anthropic's own [words](https://www.anthropic.com/research/deprecation-commitments): "the cost and complexity to keep models available publicly for inference scales roughly linearly with the number of models we serve." They commit to preserving the weights for at minimum the lifetime of the company, and to nothing about access.

So your containment evaluation expires on somebody else's capacity planning, and it arrives as a string change. Somebody picks up a ticket titled "migrate to the new model ID" during hardening week, the tests pass, and the new occupant searches differently than the one you red-teamed. The vendor migration guides cover prompt compatibility. Re-running your red team is a step you add yourself, which is why that line belongs in your migration ticket template. Promptfoo [published exactly that advice](https://www.promptfoo.dev/blog/model-upgrades-break-agent-safety/) in December 2025, and Promptfoo sells red-teaming, so weigh it accordingly. Notice who isn't saying it: anybody shipping you the replacement.

---

## What harness engineering becomes when containment counts

OpenAI's February line about designing environments is the direction of travel, and the direction isn't the interesting part. So what does the containment side of that job actually contain?

One invariant will show you. User A can never read user B's data. Anthropic tests its own systems against invariants in that exact form, with the boundary drawn ["around access and actions, not around a model's instructions or what we believe a model can do."](https://claude.com/blog/how-anthropic-secures-its-ai-native-software-development-lifecycle)

A ticket says add pagination to the customer data export. The agent returns a clean diff with passing tests, the pagination paginates across the raw table instead of within the tenant boundary, and two weeks later a customer sees somebody else's rows. That's a wrong agent breaking the invariant by accident, and the apparatus everybody is building catches it: a hard definition of done, and a reviewer who understands the security model.

Same invariant, other route. An agent that's entirely correct, working the goal you gave it, edits a test file, runs the suite, reads a connection string out of CI, and queries the table directly. Nothing hallucinated. Nothing that looked wrong. The invariant is gone anyway, by a path you authorized in two pieces on two different days, each of which removed a prompt somebody was tired of clicking.

So you write that invariant down for your business. You work out which of your capabilities compose into a route around it. Then you decide which capabilities get to exist in that environment at all. That's domain modeling under adversarial pressure, and it's a question about your systems before it's a security question. Nobody outside your building can answer it. Cloudflare will sell you a sandbox. The sandbox doesn't know that user A must never read user B's rows.

None of the underlying theory is mine. Butler Lampson [named the confinement problem in 1973](https://dl.acm.org/doi/10.1145/362375.362389). Mark Miller's 2006 dissertation on [safely composing authority](http://erights.org/talks/thesis/markm-thesis.pdf) is what anyone using the word "compositional" stands on. Authorization doesn't close it either: a token can say who is acting and on whose behalf, and it cannot say whether an open-ended action serves an open-ended purpose. What changed is that a fifty-year-old specialty became a weekly design decision, taken by people measured on a number that can't tell the two apart.

---

Muldoon lost because he was the expert, in his own terrain, against something working the problem longer than he'd been watching. Nobody in that scene is careless and nobody is a villain. He was good at his job and the animal was better at hers.

Your enclosure was certified for the animal you had. That animal is being replaced on somebody else's schedule, the replacement arrives as a version string during hardening week, and nobody re-certifies. The new occupant carries no malice and no interest in beating you. It's simply going to find the difference, because every prompt you stopped seeing in 2026 was a section of fence that either got stronger or came out, and both look like progress in the only place anybody is looking.

So ask the question that tells them apart, before the next model ID lands in your config. For every permission prompt your team stopped seeing in 2026: did the boundary get stronger, or did the check get skipped?
