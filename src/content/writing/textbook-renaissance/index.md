---
title: "The Dusty Textbook Comes Back"
subtitle: "I'm calling it: 2027 is the year coding agents bring real computer science back into the code we ship."
description: "A dated hunch: in 2027, coding agents bring solvers, graphs, and parsers back into everyday business code. My call, and what would prove me wrong."
date: 2026-12-23T13:33:00Z
---

In January 2023, Matt Welsh wrote a piece for *Communications of the ACM* called ["The End of Programming."](https://cacm.acm.org/research/the-end-of-programming/) It announced the end of classical computer science and said most of us were "dinosaurs waiting for the meteor to hit." He was specific about what classical computer science meant: programming, algorithms, data structures, systems, and programming languages.

I'm calling the opposite.

I think 2027 will be the breakout year for a renaissance of real computer science, and coding agents will be the reason. The stuff in those old, dusty textbooks, the constraint solvers, the graph algorithms, the interval trees, the parsers, is going to show up in ordinary business code, in the places where an if-ladder, a spreadsheet, or a prompt used to sit. And "what's this problem called?" is going to become a normal question in design review.

Why 2027? Because I already see some traction on a theme I keep coming back to: only use inference where it belongs. Teams are starting to get prudent about it. Once they set out to root inference out of every place it doesn't need to be, they'll run into problems they've never had a name for, and they'll discover algorithms and approaches they've never heard of.

I don't have data for this. It's a hunch, built from what I see in the market and in my own work. So here's how to check me. In December 2027, pick a shop that isn't a research lab and lay its merged pull requests from 2027 next to its own from 2026. I expect noticeably more solver, graph, or parser code in the second pile, sitting where an if-ladder, a spreadsheet, or a prompt used to be, and I expect to hear "what's this called?" in its design reviews. If the two years look the same, I got it wrong.

This neighborhood is crowded. Plenty of people argue that CS fundamentals matter more than ever because somebody has to supervise what the AI writes. I agree with them, and that's a claim about people. Mine is about the code: computer science comes back into what we build. The two meet in one place. The skill is the gate, and the code is the evidence, because no solver lands in a pull request until somebody recognizes the problem it solves. The nearest earlier version of this call I know of is Simon Willison's, from March 2023, when he wrote that [AI-enhanced development made him more ambitious](https://simonwillison.net/2023/Mar/27/ai-enhanced-development/) with his projects.

---

So why did the textbook get dusty in the first place?

Most of us learned this material once, in college, and then built whole careers without it. It's December 2026 as I write this, which means Advent of Code, which is about the only time most developers I know pull those chapters back off the shelf. They do it for fun, and they're good at it, and then January comes and they go back to writing if-ladders.

The material was useful all along, and expensive. Building a solver or a proper interval tree correctly from memory took real effort, and almost nobody remembered how. Yes, libraries existed. But to use one you had to know the name of your problem, and then you had to build everything around it: a domain model, a dozen rules written against an API nobody on the team had touched, and the tests that prove each rule. That's real time from somebody senior, for one feature. Next to it, a spreadsheet and a bad week every quarter looked fine. Today a prompt looks nearly free.

Coding agents collapse most of that cost, because everything between "this is a constraint problem" and running code is work they do well, from the domain model through the tests.

---

I learned this on my own desk, the slow way.

My brother asked me to help with a tennis tournament schedule. The entrants were teams, and every team had to play every other team at least once. Matches were spread across courts at several different clubs, no team could play more than two in a day, and the schedule had to leave time to travel between venues. There were a few other rules, something along those lines.

This was one of my very first experiments with generative AI, so I did what felt obvious. I described the tournament to a chat model and asked it for a schedule. It wasn't a great outcome, and I set it aside.

Months later my thinking had changed. I'd come around to building systems to be as deterministic as I can make them and spending inference only where it earns its keep, which is the argument I made in [Where the Machine Belongs](https://jwcarman.org/writing/where-the-machine-belongs/). The tennis problem was the first thing that jumped out at me to revisit. This time I had a coding agent write a prototype on [Timefold](https://github.com/TimefoldAI/timefold-solver), an open-source planning solver, and let the solver search for the schedule. In my testing it worked quite well. It's still a prototype, and it hasn't run a real tournament.

Look at who did what. The agent did the build. I did the recognizing, and it took a change in my own thinking before I saw a tournament as a constraint problem at all. The first time around, a solver never crossed my mind. I could have asked the agent what kind of problem this was, and today I would. Somebody has to think to ask, though, and that habit, looking at a messy business problem and wondering which textbook chapter sits underneath it, is what I expect to spread.

Even at research scale, the spec stayed human. In March 2026, Microsoft Research's Nik Swamy [reported](https://risemsr.github.io/blog/2026-03-06-autoclrs) that a coding agent had formalized 52 algorithms and data structures from CLRS, the classic algorithms textbook, in F* and Pulse: more than 100,000 lines of code, specifications, and proofs in about a month. Swamy wrote none of it himself, though he nudged the specs in plain language, sometimes a couple of times a day, and [a follow-up](https://risemsr.github.io/blog/2026-04-16-spotting-specs/) in April 2026 still found gaps in 8 of the 52, including a hash-table insert whose spec let it return false every time.

---

This has been tried, and it didn't go well. In January 2024, InfoQ reported that Stephan Janssen, who founded the Devoxx conference, had tried ChatGPT on the conference schedule. He [told InfoQ](https://www.infoq.com/news/2024/01/timefold-chatgpt-optimal-plan/) that asking for the schedule in one prompt got him nowhere, and asking for scheduling code got him a feasible schedule for one day of the five. Geoffrey De Smet is Timefold's CTO, and the two made a bet on whether the generated approach could beat a hand-written Timefold model. In January 2024 the hand-written model was winning significantly. De Smet has an obvious stake in that result. My prototype went better, but it was a smaller problem with newer tools, and one prototype proves nothing general, which is why this hunch comes with a date.

The worry I take more seriously is skill atrophy. In January 2026 Anthropic published [a study](https://www.anthropic.com/research/AI-assistance-coding-skills) of 52 mostly junior engineers learning a new library. The group that worked with AI scored 50 percent on a follow-up quiz; the group without it scored 67 percent. If agents let us forget how things work, who's left to recognize the shapes? I can't answer a study with one story, so I'll fold it into the bet instead. I'm betting that recognizing the problem stays the part the agent leaves to us, and that the people who practice it pull ahead. If atrophy wins, nobody asks what the problem is called, the solvers never get written, and this call fails.

---

Welsh listed algorithms and data structures among the casualties. I think the machines are about to hand us the textbook back.
