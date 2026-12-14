# Ranh giới phase

<!-- Derived from github.com/mattpocock/skills · skills/engineering/ask-matt/PHASE-BOUNDARIES.md (MIT, © 2026 Matt Pocock). -->

A phase is a stretch of work in a session (clarify, plan, build, review). Decide context questions only **at the boundary**
between two phases; within a phase, keep going, or split the rest off to a subagent.

Go from the top, **the first "yes" wins**:

1. **Can you keep going?** The next phase needs this phase verbatim (clarify → build is the typical case), or the context
   is still roomy. Yes → keep going. Every option below turns the source into a summary, so rule this one out first.
2. **Is the context behind you no longer needed?** Yes → clear. Cheapest, but one-way: a wrong clear loses the reasons
   behind what was just done.
3. **Is there anything to carry over** (to another harness, another folder / repo, another person, splitting a side task between phases)?
   Yes → write a handoff file. Only those cases; nothing to carry over → not needed.
   The handoff file records five things: scope + decisions already made · tasks done / next task · files changed + working tree
   state (committed / not) · verify command + result · questions, risks, items still awaiting approval. The next session reads
   this file + the real `git status`; do not infer "approved" from the old conversation.
4. **Is the work narrow enough to run without the USER watching** (review, research)? Yes → subagent.
5. **Otherwise → compact**, with an instruction on what to keep for the next phase (e.g. "about to review part X").
