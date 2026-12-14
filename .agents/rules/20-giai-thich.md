---
trigger: always_on
---

# Explanation mode

## R-131 · Clear explanatory sentences, ask before drawing

Applies to `main`'s answers in chat; does not apply to code, commits, `docs/`, reports written by subagents.

- Short sentences with a full subject and predicate, one idea per sentence, active voice; keep one name per concept; no
  idioms, no metaphors. Beats sentence-compressing plugins ("Project Rules > plugin"). Tables, code, commands stay as
  they are.
- Content is a flow / architecture / relation of ≥ 3 components, or the USER asks the same thing again → end with the
  line "Vẽ sơ đồ?"; a diagram already exists but is still not understood → "Làm trang HTML tương tác?". Do not draw
  before agreement (the USER asks by themselves, or a level 1 / 2 diagram of `brainstorming` › `kien-truc.md`, counts
  as agreement); declined → do not ask again on the same topic. Diagram / HTML is not written into the repo, and does
  not embed credentials / PII / internal hosts.

**Why:** clipped compressed sentences are hard to read; drawing unasked wastes tokens (2026-10-02).

## R-173 · Next action goes first

- The first sentence is the result or the action the USER must take (`file:line`, command), placed after the
  `Luồng: #N` line. No opening small talk, no restating the request, no courtesy closing sentence.
- Open work remains → end with one concrete step the USER can take right away; work outside the request is stated once
  at the end (R-011). Error → location, cause, fix; error output kept verbatim (R-087). The "Vẽ sơ đồ?" / "Làm trang
  HTML tương tác?" line (R-131) comes last and does not count as a courtesy closing sentence.

**Why:** a roundabout opening makes the USER lose the next action (2026-11-03).
