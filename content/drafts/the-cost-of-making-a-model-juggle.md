---
title: "The Cost of Making a Model Juggle"
date: 2026-12-04
author: "Jackson Cummings"
status: draft
issue: "J–012"
slug: the-cost-of-making-a-model-juggle
category: "Essays"
summary: "Why piling unrelated instructions onto an agent can make a capable model less effective at the task it was supposed to solve."
tags: ["LLMs", "Context engineering", "Prompt engineering", "Inference-time reasoning", "Instruction interference", "Task decomposition", "OpenFork"]
---

# The Cost of Making a Model Juggle

I've been trying to articulate something about working with language models that is easy to mistake for a complaint about token usage.

I don't think giving an agent a thousand things to think about at once is particularly conducive to good work. And I don't only mean enormous prompts. A small behavioral rule that has practically nothing to do with the task can be part of the problem. Take a seemingly trivial "okay" rule, for example. Whatever its purpose, the agent now has one more instruction to interpret while trying to do something else.

My concern isn't necessarily that the rule uses too many input tokens, or that it directly increases my usage bill. It's that I may have made the model spend part of its inference considering something that contributes almost nothing to solving the actual problem.

You can make a very capable model seem considerably less capable by repeatedly asking it to juggle considerations that have little reason to be handled together.

## The work and the instructions around the work

Imagine asking an agent to investigate a defect in an unfamiliar application. The actual engineering work involves understanding the failure, tracing the relevant code, identifying a cause, changing the implementation, and verifying the behavior.

Now imagine wrapping that objective in a growing collection of independent requirements about how the agent should acknowledge messages, structure its replies, narrate its activity, choose terminology, remember previous caveats, format updates, and respond to situations that may never arise.

Each requirement may sound reasonable when considered separately. But the model receives them as part of the same operating context. It has to determine whether a rule applies, how it interacts with other instructions, and whether its next action satisfies it. Sometimes that work is necessary. Sometimes I've added a decision that has no meaningful relationship to the defect.

I think this is a more useful way to describe the cost than saying that the context is simply "too long." A long technical document containing the exact information needed for a problem can be extremely valuable. A much shorter set of unrelated behavioral instructions can be surprisingly intrusive. Length and the number of distinct decisions are different properties.

The model doesn't have to explicitly recite every instruction for those instructions to affect it. They can change which continuation looks appropriate, which checks seem necessary, and which actions it prioritizes. In an agent that can use tools, the consequences can become actual operations rather than merely different wording.

## More reasoning is not necessarily more reasoning about the problem

This is where I find the argument especially interesting.

Modern reasoning models can generate intermediate reasoning before producing their final answer. That creates an intuitive temptation to evaluate the work by how much reasoning the model performed. But reasoning tokens are not units of useful progress. A model can spend many of them reconciling instructions, second-guessing an incidental choice, or repeatedly checking a condition that does not affect the objective.

I am not claiming that every irrelevant instruction consumes a fixed number of hidden reasoning tokens, or that I can see exactly how a proprietary model allocates its internal computation. I am describing a practical concern about **what the inference is being directed toward**. The relevant failure could appear as extra deliberation, a worse decision, unnecessary tool calls, or a completed response that obeys peripheral rules while missing the main task.

Research gives this concern some substance. Harada and colleagues evaluated ten language models in [When Instructions Multiply](https://aclanthology.org/2025.findings-emnlp.896/), using benchmarks that combine up to ten text-generation instructions or six programming instructions. They observed declining instruction-following performance as the number of instructions increased. That directly supports the claim that handling multiple simultaneous requirements is itself a capability with limits.

Another related result comes from [Thinking Hard, Not Smart](https://arxiv.org/abs/2608.07968), published in 2026. In an exam-like setting where several questions shared a reasoning budget, models struggled to allocate effort according to difficulty and value. They tended to work sequentially and spend disproportionate effort on earlier questions. That experiment is not about auxiliary prompt rules, but it demonstrates why I hesitate to assume that a reasoning model will automatically distribute its effort according to what matters most to me.

[When More Thinking Hurts](https://aclanthology.org/2026.findings-acl.1199/) also reports diminishing returns and cases of overthinking as reasoning budgets increase. The point I take from this work is not that thought is bad. It's that useful reasoning and the quantity of reasoning are not interchangeable.

## Context can be available without being useful

I've already written in *What a few words can carry* about semantic compression and how much shared context can sit behind a short instruction. I still believe that. I'm not suddenly advocating a tiny context window or asking agents to forget everything except the latest sentence.

What I want is context that helps the model reconstruct the objective and make the next decision.

Chroma's [Context Rot](https://www.trychroma.com/research/context-rot) investigation compared focused inputs with much longer conversation histories containing largely irrelevant material. Models that could answer the focused questions reliably often degraded when they had to retrieve the needed information from the full history. That study concerns retrieval and context length, not simultaneous behavioral constraints, but it describes another way in which information that is technically present can become less useful during inference.

An agent can need extensive evidence without needing an extensive set of active instructions. The source files, previous test results, and rejected hypotheses may be relevant to the engineering investigation. A standing requirement to follow an unrelated conversational ritual is a different kind of context.

I want to separate those categories instead of treating every sentence inside the prompt as equally deserving of the model's attention.

## My hypothesis about learned patterns

There's another part of my reasoning that I find compelling, although I haven't experimentally demonstrated it.

Language models are trained through exposure to patterns in language, code, problems, solutions, instructions, and feedback. I suspect an inference becomes more reliable when the task presented to the model resembles a coherent kind of work it has learned to perform, rather than an artificial combination of many weakly related obligations.

A model asked to debug a function can operate in a recognizable problem-solving pattern: inspect evidence, reason about the mechanism, propose a correction, test it. Ask that same model to debug, police several unrelated stylistic rules, maintain an elaborate status ritual, arbitrate competing objectives, and continually reassess whether it is allowed to continue, and the shape of the task changes.

In the language I've been using to explain this, I want each inference to be closer to the kinds of task execution the model has learned. Decomposing a complex objective into coherent pieces may help for that reason, in addition to making the workflow easier to organize.

That is a hypothesis about the mechanism, not a finding about the distribution of any particular model's training data. I don't have the training corpora or a controlled intervention that would let me attribute a performance difference specifically to training-distribution proximity. Other explanations, including instruction interference, context retrieval, positional effects, and the difficulty of allocating effort across competing demands, could contribute.

Still, I think the hypothesis is worth examining because it suggests a practical design direction: reduce the number of unrelated decisions that any one model invocation must resolve.

## What I would change in an agent runtime

This connects directly to my work on OpenFork. I've spent a lot of time trying to make the tools surrounding the model carry responsibilities that don't require the model's judgment.

If a tool can reject an ambiguous edit, return the relevant line numbers, and preserve the file without making a guess, I don't need to repeatedly remind the model to be careful about duplicate matches. If a test runner can identify the relevant failures and return bounded output, the model doesn't need to sift through every successful assertion. If the host knows that a session is resuming under a different model, that implementation detail does not have to become another question for the resumed agent to solve.

Those are different mechanisms, but the direction is consistent. Make operational facts explicit where they belong. Keep deterministic checks in the software when possible. Give the model the information and discretion necessary for the actual judgment.

Task decomposition follows the same idea, with an important engineering consideration: separating a problem into steps introduces handoffs. If the pieces depend heavily on one another, poorly designed decomposition can lose context, repeat work, or obscure who owns the final result. [Select-Then-Decompose](https://aclanthology.org/2025.emnlp-main.278/) is interesting precisely because it evaluates which decompositions are useful for different tasks instead of assuming that decomposition is always beneficial.

I don't want five agents maintaining five elaborate checklists merely to avoid giving one agent a checklist. I want the simplest execution structure that keeps each worker oriented toward something it can actually accomplish, while preserving the evidence and constraints needed to reconnect the work.

This also fits what I argued in *The Thinking Behind My Short Prompts*. A short prompt can be effective because the essential context is already established, because I deliberately leave the method open, or because the work is genuinely simple. The amount of thought that goes into deciding what to say is not reflected in the number of words I eventually send.

## How I'd actually test it

I would start with a set of reproducible agent tasks that have objective success conditions: locate and correct a bug, answer a question using a repository, or implement a small feature against tests. Run the same tasks with the same models and tool access, varying what surrounds the core instruction.

One condition would contain only the objective and necessary constraints. Other conditions would add increasing numbers of compatible but unrelated behavioral rules. A separate condition would add a similar number of tokens of non-instructional material, so that prompt length isn't automatically mistaken for instruction interference. Another would contain relevant requirements of comparable length. Finally, I would compare a single overloaded invocation with a staged workflow that handles independent considerations outside the main problem-solving step.

I would measure whether the primary task succeeds, whether mandatory constraints are honored, how often the agent takes off-objective actions, how much inference and wall time it consumes, and whether its result survives independent verification. Repeated trials and multiple models would help distinguish persistent effects from one unusual continuation.

That would test the practical effect I'm concerned about. It would not, by itself, identify the precise internal mechanism or prove my training-distribution hypothesis. I would want to keep those questions separate.

For now, this is a design intuition supported by related empirical findings, not an OpenFork benchmark I've already run. The next useful step is to turn it into a controlled experiment rather than add another paragraph of instructions telling agents to focus.

I want to find out how much better the same agent performs when I stop making it consider things that never needed to be part of its task in the first place.
