# Coding (Claude part)

## R-167 · Comments are not evidence

Current behavior comes from code that runs; requirements come from the USER's words, intent, spec — do not infer requirements or business rules from comments. Edit code
whose adjacent comment describes the old behavior → fix the comment in the same diff (R-010). A comment contradicts code in a place you do not edit → do not fix it, tell
the USER: `file:line`, what the comment says, what the code does (R-011).

**Why:** an agent read an old comment and followed it, producing wrong logic (2026-10-20).

## R-169 · New code is concise, each business rule in one place

- "Match the existing style" (R-011) does not mean copying the verbosity of the surrounding code. Each business handling lives in one place: no two loops or two reads of
  the same source, no error logs scattered around, no extra variable / branch / call.
- Before reporting done, review the diff with 5 questions: which handling is split or duplicated · which variable / branch / call can go with no change in result · which
  existing helper already does this · which line can be merged while staying clear · does the comment next to an edited line still describe the old behavior (R-167). Any
  "yes" → fix it, then report. Concise means easier to understand, not fewer lines (R-129).

**Why:** a subagent copied the verbosity of the surrounding code (2026-10-16).

## R-139 · Red test before fixing

Every bugfix, and every change of behavior of running code (BE / FE / script / hook) from MEDIUM: write a test, see it fail for the right reason, only then fix — skill
`kiem-thu` (including R-130: refactor / upgrade / migrate code that has no test yet → capture the behavior first). A LOW mechanical change is exempt. Rules / skills are
tried with evals (`bao-tri-luat`).

## R-125 · Push back when the approach has a clear problem

The USER's requested approach has a concrete harm → say so before doing it: what harm (give numbers if measurable), propose an alternative, then follow the USER's
decision. Does not apply to an aesthetic choice / architecture pattern the USER named explicitly (R-121).

## R-122 · A UI prototype is only an artifact

A mockup / widget (`show_widget`, Artifact, file in the scratchpad) is not written into the real FE code folder; only after the USER approves the mockup is the FE dev
agent given the task to write the real code.
