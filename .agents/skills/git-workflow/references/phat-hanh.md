# Phát hành gói APM

Applies when the repo packages APM: it has `CHANGELOG.md` and a `version` in the `apm.yml` of each package.

1. **Enough review?** `git log --oneline <tag cuối>..HEAD -- <thư mục nguồn gói>`: every commit that touches a rule /
   skill / agent / hook has passed a reviewer (R-120) — including commits from other sessions. Not yet → review first,
   do not tag. Then, as a question that does not block the tag: tasks from `git log --name-only --format= <tag cuối>..HEAD -- docs/artifact`, their unmarked `Đã chốt` lines dated after the last tag, per `grilling` › `adr.md` › Dò ADR.
2. **CHANGELOG.** Collect `[Unreleased]` — keep entries other sessions already wrote — into `## [X.Y.Z] - YYYY-MM-DD`,
   leaving an empty `## [Unreleased]` above it. Group by the file's headings (Added · Changed · Deprecated · Removed ·
   Fixed · Security), each entry with a package prefix. Anything the consumer must do → **⚠ Consumer**. Behavior that
   changed from the previous version → write "khác X.Y.Z". A remaining risk taken on purpose → write it down, do not
   hide it. The file has comparison links at the bottom → add a line for the new version and fix the `[Unreleased]`
   line.
3. **Bump version.** Map each changed file to the package that contains it, and bump the `version` of each such
   package. A file kept in several copies across packages (for example a shared hook) → bump every package that holds a
   copy. Tag by the package version that the CHANGELOG declares. A release that changes only packages other than `core`
   → still bump `core` too, so it carries the tag number (`apm update` only moves the pin to a tag), and the CHANGELOG
   says "`core`: chỉ bump version để mang số tag" (USER decided 2026-10-08).
4. **Commit + tag:** SKILL.md §1–§2; message `chore(<các package>): X.Y.Z — <tóm tắt>`. Work was on a branch → merge it
   into the main branch first (SKILL.md §3.6). The `chore` commit (CHANGELOG + bump) is made on the main branch after
   the merge — it changes no code / rules, so it does not open a branch. Tag on the main branch, on exactly the `chore`
   commit: `git tag -a vX.Y.Z -m "<tóm tắt>"`.
5. **Push:** SKILL.md §3. After the push → SKILL.md §4 in the repos that use the package, including this repo itself if
   it installs its own package.
6. **Patch a released version.** Never delete or move a pushed tag — a consumer may already have pinned it. Patch with a
   new patch release; any effect on consumers (data already exposed, steps they must take) → the **⚠ Consumer**
   entry.
