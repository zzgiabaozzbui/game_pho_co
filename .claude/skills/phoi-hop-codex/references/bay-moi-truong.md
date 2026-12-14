# Bẫy môi trường khi gọi Codex

Open when step 1 of `phoi-hop-codex` reports an error, or `codex-companion task` hangs. Each entry: sign → fix → who acts.
The global Codex configuration and the USER's Codex processes belong to the USER: main only makes proposals and never edits them itself.

- **Windows sandbox `elevated` fails.** Sign: every Codex shell command and file write fails with
  `helper_unknown_error: setup refresh had errors`; the log in `~/.codex/.sandbox/` records a file "being used by another process".
  Fix: the USER sets `[windows] sandbox = "unelevated"` in `~/.codex/config.toml` (weaker network isolation, the USER decides).
  Main does not edit this file and does not kill Codex processes in bulk.
- **`task` hangs at "Starting Codex task thread".** Sign: no thread id after several tens of seconds. Common cause:
  the companion's `app-server-broker` points to an app-server that has died. Fix: stop the broker process and delete `broker.json`
  in the plugin's state directory (the path is printed by `codex-companion status`); on the next call the companion rebuilds it by itself.
- **A hung job blocks `--resume-last`.** Sign: "Task … is still running" although no process remains. Fix:
  run `codex-companion cancel <job>` with `MSYS_NO_PATHCONV=1` (Git Bash turns `/PID` into a path, so `taskkill` fails);
  continue with `--fresh` plus a fully merged prompt.
- **`node --test` reports `spawn EPERM`.** A sandbox limitation, not a code error. Fix: tell Codex to self-check with
  `node --test --test-isolation=none <file>`; main re-runs the original command outside the sandbox. Codex may also see false Git errors
  in the sandbox — do not use those fail counts as evidence.
- **A thread created through the companion differs from a thread created in the app.** Measured on this machine: `cwd` is the correct repo folder but `originator` is
  `Claude Code` and `thread_source` is empty (a thread created in the app has `Codex Desktop` and `user`). It is not yet verified which field the app uses to filter the project
  list, so these sessions may not appear in the app's project list. Way to view them again: `codex resume <id>`.
