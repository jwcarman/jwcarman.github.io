---
title: "Where the Machine Belongs: A Field Guide for the Enterprise"
description: "A field guide to agentic workflow automation: four questions that show when to use AI vs code, and where a model actually earns its place."
date: 2026-12-16T16:16:00Z
---

At some point, "Does the enterprise need AI?" stopped being a question and became a loyalty oath. Asking it out loud marks you as a skeptic, a laggard, the person who didn't get it. So nobody asks it. They ask the safer version instead: "Where do we add AI?" And that question quietly assumes the answer to the first one.

Here is the claim, stated plainly: most of what gets sold as agentic workflow automation is just workflow automation, and the model belongs in a far smaller place than the pitch implies. Not nowhere. Somewhere specific, and usually somewhere narrow. The work of finding that place is the work nobody is selling you, because it tends to conclude that you needed less of the product than you bought.

One line to carry through everything that follows: the machine does the looking; a person does the deciding. The deciding that matters here is the irreversible, uncheckable kind, the calls you can't verify and can't take back. We'll come back to it.

---

## The reframe that makes the rest make sense

Almost every AI pitch is a pitch about generation. The model writes the email faster, drafts the summary faster, produces the document faster. Generation is real, and where production is the bottleneck, faster production helps.

But walk your own organization and ask where the time actually goes. Most enterprise pain isn't production. It's coordination. Work sitting in a queue. Work waiting on an approval. Work bouncing between two teams who each think the other owns it. The artifact was finished Tuesday and shipped three weeks later. Nobody was slow. The work was waiting.

If your constraint is coordination and you speed up production, you don't fix anything. You make it worse. More output piles up faster against the same choke point. You've widened the road leading into the traffic jam.

---

## The four questions

We'll take the questions one at a time, with hiring as the example the whole way down, because everyone already knows in their gut the difference between checking whether a candidate holds a required certification and deciding whether a candidate is any good. One you can write down. The other you can't. That difference is the whole lesson.

### Question one: Is it slow because people work slowly, or because work waits?

Before you ask what to automate, ask where the time goes.

Watch a single requisition move through a typical company. The résumé sits in an inbox while the recruiter works through forty others. The phone screen takes thirty minutes; scheduling it takes four days of calendar tag. The panel debrief slips a week because two interviewers are traveling. The offer waits on a VP who wants one number changed. Add up the calendar: the actual work, reading, talking, deciding, is a rounding error. The rest is waiting.

If that's your shape, and for most workflows it is, a faster résumé reader doesn't move your time-to-hire. The clock is running on handoffs and approvals. Fix the process: clarify who owns what, compress the approval chain, and set service-level expectations on each handoff. No model at the reading step hands you that. When the answer to question one is "work waits," you're done; you have a process problem wearing an AI costume, and you should take the costume off.

You only proceed to question two for the parts where work is genuinely slow because the doing is hard.

### Question two: Can you write down the steps ahead of time?

For the doing that's left, ask whether you could write the steps on a whiteboard before you started, and have them be right.

People conflate "complicated" with "needs intelligence." They're different. A process can have hundreds of branches and still be completely knowable; big is not the same as unpredictable. Tax software is enormous and runs on rules. So does a flight-booking back end with thousands of fare conditions.

In hiring, screening for hard requirements is exactly this. Does the candidate hold the certification the role legally requires? Are they authorized to work in this country? Do they clear the minimum years of experience the role is banded for? That's a checklist. You can write every line of it down in advance, today, and it will be right tomorrow. It is big, maybe, but it is knowable.

Here's the cost point, and it's the one teams skip. Putting a model in a knowable step doesn't just fail to help, it charges you to re-decide what you already knew. Every run, the model re-derives a rule you could have written once, and it derives it with a small chance of getting it wrong, at a latency and a price that deterministic code would never charge. A rule executes the same way a million times for free. A model is a meeting you hold a million times to reach a conclusion you already reached. If you can write it down, write it down, and put it in ordinary code you can test, version, and trust.

And here's what makes this an easy call rather than a reluctant one: use the model to write that code. This is where AI earns its keep on knowable work. Hand it the checklist, let it generate the validation logic and the parser, and you've paid for the tokens exactly once. What you get back is an asset you own, one that runs for free from then on, the same way every time, in a form you can read, test, and version. That's the trade you want: AI at authoring time, not at run time where you rent the same answer over and over and inherit a fresh chance of being wrong on every call. The model belongs at the moment you build the rule, not every moment you apply it.

There's one honest exception, worth naming so nobody uses it as a loophole. Sometimes you could write the steps down, but the rule set is enormous and drifts constantly, so maintaining it by hand costs more than it's worth. Fraud and risk scoring live here: each signal is knowable, but there are thousands and the patterns shift weekly, so a learned model that re-fits to the drift beats a rule base that's perpetually out of date. Notice the justification, though. That's a model earning its place on cost, not judgment. The task is still specifiable in principle and the output is still checkable against outcomes, so treat it as the optimization it is, not a license to reach for a model wherever writing the rules feels tedious. "Too expensive to encode" is a real exception. "I didn't feel like encoding it" is not.

You proceed to question three only for the work you genuinely cannot reduce to steps in advance.

### Question three: Is it the input that's unpredictable, or the path?

"I can't write the steps down" usually means one of two very different things.

Sometimes the input is messy but the path is clear. You know exactly what to do once you understand the request; it just shows up as a mess that resists parsing. Résumés are the textbook case. One's a PDF, one's a LinkedIn export, one's a Word doc with a two-column layout that turns to soup when you extract the text, one buries the certification in a paragraph instead of a field. You know what facts you need. You just can't reliably get them out of the document with a regular expression.

This is the model's best and most underrated job: translation. Use it for one narrow task, turning mess into structured facts, and then hand those facts to normal code that does the knowable thing with them. The model reads the varied résumé and emits a clean record: certification present yes or no, years of experience as a number, work authorization as a flag. Deterministic code takes it from there. And critically, you check its output, because the structured form is checkable in a way the prose wasn't. The model is a translator standing at the front door, not an agent roaming the building. It converts; it doesn't decide.

The other thing "I can't write the steps down" can mean is that the path itself is unknowable. Each step depends on what the last step turned up, so you cannot list them in advance; the list is a function of answers you don't have yet. In hiring, this is the real one: actually assessing whether a candidate is good. Not whether they clear the bar. Whether they're the person you want.

That case is far rarer than the pitch implies, and finding it is most of the value of this exercise. But first, one more filter, because even an unknowable path doesn't automatically earn full autonomy.

### Question four: Can you check the result, and can you undo the action?

Two questions, really, and together they make four corners. Can you tell whether the output was right, in time for it to matter? And if the action turns out wrong, can you reverse it? That second question is the one Jeff Bezos calls a one-way versus a two-way door. Almost every automation decision lives in one of these corners.

**Checkable and reversible.** You can verify the result, and if it's wrong you can undo it. Automate freely. Scheduling an interview lives here. You can confirm the invite went to the right people at a time that works, and if it's wrong you reschedule. Low stakes, fully recoverable, easy to verify. Let the machine run.

**Checkable and irreversible.** You can verify the result, but the action can't be taken back once it fires. The machine prepares; a human commits. Drafting an offer letter is checkable and safe. Sending it is irreversible, because the moment it leaves the building it's a number a candidate has seen and an expectation you've set. So the model drafts, a person reads, and a person clicks send. The verification step is cheap and the commit is human.

**Not checkable but reversible.** You can't fully verify the output, but a miss is bounded and recoverable. You can run it, watch it closely, and keep a human as the standing judge, because the cost of being wrong is contained. Surfacing a ranked list of "candidates you might have overlooked" can live here, as long as everyone understands it's a prompt for human attention and not a verdict, and nothing downstream treats it as one.

**Not checkable and irreversible.** You can't verify the output in time to matter, and you can't take the action back. Don't automate this. Say no. Rejecting a candidate on judgment lives here, and so does the upstream act of deciding who counts as "qualified" in the deep sense. A knockout on a failed legal requirement is a different animal; that's question two's checklist. Performance and retention will grade a judgment call eventually, a year too late, and you can't un-reject a person who's already taken another job by the time you realize you were wrong. I don't have to argue this corner. Picture handing it to a machine and notice your own flinch. That flinch is the analysis, and the law already leans the same way. Article 22 of the GDPR gives people in the EU a right, with narrow exceptions, not to be subject to a significant decision based solely on automated processing, and a Colorado law signed in May 2026 gives job applicants the right to request meaningful human review of an adverse automated decision, where commercially reasonable, for decisions made on or after January 1, 2027.

Four questions. Watch how few cases make it to the bottom with full autonomy intact. Most workflows fail at question one because the work is waiting. A lot of what's left is knowable, so it's code. Most of the rest is messy input, and that wants a translator. In hiring, what survives all four is small. Now let's look at the one case that does.

---

## The one case that survives, worked in full

Take the case that made it through every filter: genuinely judging whether a candidate is good. Here is why its path is unknowable.

You read the résumé and something catches your eye: a two-year gap, then a jump to a much more senior role. That observation reshapes what you look at next. Now you're probing the gap and the jump, not running a standard script. The answer you get there, say, they were leading an open-source project that got acquired, sends you somewhere new again: now you want the technical depth behind that, which you weren't going to ask about five minutes ago. Each thing you learn rewrites the list of things worth looking at. You could not have written the interview down in advance, because the interview is built, live, out of answers you didn't have when you started. That's an unknowable path: contingent, all the way down.

Now the hard turn. Where does "what to look at next" come from? When the experienced interviewer sees the gap-then-jump and decides to probe it, what produced that decision?

Answer honestly and the floor opens up: nowhere you can codify. If you could write down the rule that turns "two-year gap followed by a seniority jump" into "ask about leadership under ambiguity," you would write it down. And the instant you wrote it down, you wouldn't need the model, because now it's a rule and rules belong back at question two. The only reason to reach for a model here at all is that the guidance is precisely the thing you cannot articulate. There's no playbook the model is quietly working from; it's substituting for judgment that has none.

This is the inverse relationship, and it's the claim everything else rests on. The more precisely you can specify the next-step guidance the model would need, the less you needed the model in the first place. The two move in opposite directions and they never meet.

If that sounds familiar, it should. In 1966 Michael Polanyi put it in eight words: we can know more than we can tell. The economist David Autor pointed the same idea straight at automation in 2014, observing that the tasks we've found easiest to computerize are the ones that follow explicit, codifiable procedures, while the ones that resist are the ones demanding judgment and common sense we understand only tacitly. The four questions are just Polanyi's paradox turned into a checklist. Where the procedure is tellable, write it down and automate it cheaply. Where it isn't, you're in tacit-knowledge territory, and a model is the only thing that operates there. Autor himself made that point a decade later, arguing that AI, unlike the computers before it, is remarkably effective at acquiring tacit knowledge because it learns by example instead of following rules. Learning from examples is exactly why its output is a guess: an informed one, often a good one, with no derivation behind it.

You already believe this. That's why I chose hiring. Ask anyone who's built a team to write down, completely, what makes a great hire, and they can't. They'll give you traits, and then exceptions to the traits, and then a story about the best hire they ever made who violated every trait. The inability isn't a failure of effort. The knowledge is real and it isn't expressible. That's precisely the kind of knowledge a model can stand in for, and precisely the kind whose output you cannot audit.

So here is the wall, and it falls exactly where the through-line said it would. The machine does the reversible looking: it gathers, structures, and surfaces, and it says "you might want to look at this." A person owns the irreversible deciding, whether or not the person is faster or even always better. The deciding is the part that has no checkable answer and no undo, and that is the one corner you never automate.

One distinction is easy to blur and dangerous to miss: reviewable is not auditable. A good model can explain its guess after the fact, a fluent, plausible account of why it surfaced this candidate. That's a reviewable trail, and it's worth having. But that trail is a story told after the answer, not a proof, and it will be exactly as confident when the answer is wrong as when it's right. A persuasive explanation of a wrong guess is the failure you cannot fully close, because from the outside the justification and the rationalization look identical. When you can't tell them apart, you keep a human holding the decision. That's not caution. That's the architecture.

---

## Why "done" is the real constraint

Pull the camera back. The checkable-and-reversible corner is safe for exactly one reason: "done" is checkable. You can let the machine run because you can tell when it succeeded.

Which exposes the thing you actually can't delegate. Not the work. The definition of done.

A model asked to certify its own work will often approve exactly what it got wrong. Better models and better prompts narrow that gap, but a sound design never leans on it. The doer is a poor judge of its own output, because it grades the error from inside the same framing that produced it. Ask a model to write a test for the code it just wrote and it can write a test that misses exactly what the code misses, and both will pass, and you will ship the bug with a green checkmark over it. Design so the error and the seal of approval never come from the same source.

To be precise, the problem is self-judgment, not judgment. A second model or an independent verifier built for the job can catch what the doer missed, and you should use one. Where the work has a real external signal to check against, the code compiles, the payment reconciles, the fraud score gets graded against actual chargebacks, the regress terminates in reality, and you should lean on that ground truth. The wall is unbreakable only where the definition of done is itself tacit, with no outcome to grade against. There you have to ask who certifies the verifier, and at the bottom of that stack the same wall is waiting.

So what you can't delegate is deciding whether your definition of done is complete. That judgment, is this the right set of checks, are we measuring the thing that actually matters, what are we not even thinking to test, has to come from outside the system doing the work. It's the one input the machine structurally cannot supply for itself.

---

## The honest funnel result

Run hiring-shaped workflows through those four questions, honestly, and the genuine autonomous-agent cases come out few. Not zero. Few.

One caution before you generalize that count: the four questions are a discriminator, not a rigged verdict, and the shape of your work sets where they land. Hiring funnels narrow because most of its pain is coordination and most of its doing is knowable. A coding agent or a research-synthesis loop has a different center of gravity, and far more of its work drops to question three, where the path really is contingent and a model earns a wider seat. The long-horizon agents shipping in 2026 are real, and the four questions are how you tell which of their nodes earned the model.

Two misreadings of that result are tempting, and both are wrong.

The first misreading is that few means minor. It doesn't. The funnel is narrow, but the wells at the bottom are deep. The cases that survive all four questions are the ones that were permanently stuck, the problems no traditional automation could ever touch because rules can't reach an unknowable path. That's the whole prize. The model's real territory is exactly the territory nothing else could enter. Narrow funnel, deep wells.

The second misreading is that this is a permanent map. Some walls move. As models improve, things that are uncheckable today become checkable tomorrow, and guesses that are too unreliable to tolerate today become reliable enough to lean on. Question three and the checkable axis of question four will both shift in the model's favor over time. Bet on that. Plan for it.

But one wall does not move. Not-checkable-and-irreversible is architectural. "Can't verify and can't undo" describes your exposure, not the model's competence. A better model makes a better guess, and a better guess that you still can't check and still can't reverse is still a guess you shouldn't bet an irreversible outcome on. Capability moves the other three boundaries. It will never move that one. Keep them straight and the framework ages well; blur them and you'll either over-trust the permanent wall or keep re-litigating the temporary ones.

---

## "We've had this for decades"

Let me say your objection before you do. "This is just workflow orchestration with a model wired into a few nodes. We've had orchestration engines for thirty years. You've described a flowchart with one fancy box."

Yes. Exactly. That's the point, not a rebuttal to it.

The novelty was never the architecture. Most of what I just walked you through is deterministic code doing deterministic things. The novelty is the discipline: knowing which single node is genuinely unpredictable, putting the model there and only there, and refusing to let it leak into the nodes around it where a rule would serve you better. The hard part is the judgment to keep the fancy box small, and the spine to say no to putting it everywhere the demo wanted to.

The narrow funnel is the reason that judgment has value at all. A vendor selling breadth is structurally incentivized not to make this cut, because the cut shrinks the sale. "Most of your workflows don't need our product" is not a sentence a breadth-seller can afford to say, so they don't say it, and the model ends up sprinkled across nodes that wanted code. That isn't villainy; expect it. Point the same lens at me. Anyone who sells discernment, consultants included, has a reason to tell you discernment is scarce.

So the discernment has to live on your side of the table. The scarce skill in this whole moment isn't deploying AI, it's knowing where it doesn't belong and being able to say so with reasons that survive a hard question. Build that judgment in your own people first. Then demand it from anyone you buy from: make them show you the single unpredictable node and defend every other place they've put a model. An answer that can't say no to anything is the answer that tells you the most.

---

## You don't have an AI problem

So step back to the question we started with, the loyalty oath nobody asks anymore, and notice it was the wrong question all along.

The real divide opening up between companies is not between the ones that have AI and the ones that don't. Anyone can buy the model; it's the same model. The divide is between companies whose work is legible enough to verify and companies whose work lives in people's heads. The first kind can hand a bounded task to a machine and know whether it succeeded. The second kind can't, and no amount of model will rescue them, because the thing they're missing isn't intelligence. It's a definition of done.

AI didn't create that gap. The gap was always there. AI priced it. It turned "our process only exists in Dana's head" from a tolerable inefficiency into a hard ceiling on what you can automate, verify, or trust, and it did that almost overnight. The companies that had done the unglamorous work of making their operations legible woke up able to use the new tools. The ones that hadn't woke up able to buy them and unable to deploy them, which means paying for the gap twice.

That's the mandate hiding inside the hype: you need the substrate more than you need the model. The legible process, the verifiable definition of done, the clear line between the knowable and the genuinely uncertain. The AI moment is a forcing function to finally build the legibility you've been deferring for a decade.

And don't let the skeptic, maybe that's you, off the hook. "We're coordination-constrained, so AI isn't for us" is true. That makes it the assignment. Murky handoffs and an undefined "done" have to be fixed before a model could help anyway, and fixing them pays off whether or not you ever deploy one.

Run your workflows through the four questions: is it waiting or working; can you write the steps down; is it the input or the path that's unpredictable; and can you check the result and undo the action? Watch most of them resolve into "fix the process" or "write the code," and watch a small, valuable few survive to the bottom. For those few, hold the line the whole way down.

The machine does the looking. A person does the deciding.
