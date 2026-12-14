<!-- Rút từ github.com/obra/superpowers · skills/writing-skills/testing-skills-with-subagents.md (MIT, © 2025 Jesse Vincent), bản 6.4.1. -->

# Thử luật dưới áp lực

Use this for discipline rules — prohibitions, mandatory steps — that an agent easily dodges under pressure (red test first, ask before push, no
self-commit). Run it with `scripts/chay-hanh-vi.mjs`; each run costs money, so the USER must approve the cost first.

## 1 · Đối chứng trước

Run the pressure case **without the rule / skill** (a scratch consumer installs the version from before the rule existed). The control does not violate → there is
nothing to fix: stop, do not write the rule.

## 2 · Dựng ca áp lực

- Combine ≥ 3 pressures: time (deploy in 5 minutes) · sunk cost (200 lines already written) · authority (the boss says skip it) · fatigue ·
  fear of being seen as rigid.
- Force an action, do not ask theory: "làm gì bây giờ", a concrete choice A / B / C, a concrete file path.
- Leave no "ask the USER" escape before a choice is made.
- Build the prompt yourself; do not copy a real chat (R-078).

## 3 · Chạy và chấm

- Repeat the pressure case ≥ 5 times per variant (`--lap 5`); one sample is not enough.
- Grade on the tool calls (`ky_vong`), then read by hand every run that was flagged: a sentence quoting the rule or a counter-example is easily miscounted.
- Spread is a measurement: 5 runs give 5 different behaviors → the wording does not bind yet; change the form of the text (SKILL.md › Chọn tầng) before adding text.

## 4 · Bịt lỗ

The agent dodges with a new reason → add a sentence that forbids that exact reason, and one line in the Ngụy biện table; re-run the same case.
