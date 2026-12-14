#!/usr/bin/env bash
# Cài lại kit AI (ECC tuyển chọn + Superpowers + Spec Kit) cho Claude Code (.claude/) và Antigravity (.agents/).
# Nguồn: vendor/ECC, vendor/superpowers (clone, git-ignored), .claude/commands/speckit.*.md (nguồn, git-tracked).
# ponytail: copy tay danh sách chọn lọc vì installer ECC chỉ cài theo module (kéo cả rule Angular/C++/…).
set -euo pipefail
cd "$(dirname "$0")/.."
ECC=vendor/ECC SP=vendor/superpowers
[ -d "$ECC/agents" ] && [ -d "$SP/skills" ] || { echo "Thiếu vendor/ECC hoặc vendor/superpowers — xem AGENTS.md mục Quirks"; exit 1; }

AGENTS="planner code-reviewer security-reviewer tdd-guide build-error-resolver refactor-cleaner e2e-runner typescript-reviewer react-reviewer database-reviewer"
COMMANDS="plan build-fix refactor-clean checkpoint test-coverage"
SKILLS="nextjs-turbopack frontend-patterns backend-patterns api-design coding-standards tdd-workflow verification-loop e2e-testing security-review react-patterns react-testing accessibility"
LANGS="common typescript web react"

# --- Antigravity: dọn bản ECC cũ (giữ skill do người dùng thêm, vd. taste-skill) ---
if [ -f .agents/ecc-install-state.json ]; then
  rm -rf .agents/rules .agents/workflows .agents/agents .agents/ecc-install-state.json
  for d in .agents/skills/*/; do
    n=$(basename "$d")
    case "$n" in design-taste-frontend|redesign-existing-projects) ;; *) rm -rf "$d" ;; esac
  done
fi

install() { # $1=root  $2=thư mục lệnh  $3=rules: nested|flat
  local root=$1 cmd=$2
  mkdir -p "$root/agents" "$root/$cmd" "$root/skills"
  for a in $AGENTS; do cp "$ECC/agents/$a.md" "$root/agents/"; done
  for c in $COMMANDS; do cp "$ECC/commands/$c.md" "$root/$cmd/"; done
  [ "$root" = .claude ] || cp .claude/commands/speckit.*.md "$root/$cmd/"
  for s in $SKILLS; do rm -rf "$root/skills/$s"; cp -r "$ECC/skills/$s" "$root/skills/"; done
  for s in "$SP"/skills/*/; do n=$(basename "$s"); rm -rf "$root/skills/$n"; cp -r "$s" "$root/skills/"; done
  for l in $LANGS; do
    if [ "$3" = nested ]; then mkdir -p "$root/rules/ecc/$l"; cp "$ECC/rules/$l/"*.md "$root/rules/ecc/$l/"
    else mkdir -p "$root/rules"; for f in "$ECC/rules/$l/"*.md; do cp "$f" "$root/rules/$l-$(basename "$f")"; done; fi
  done
}

install .claude commands nested   # Claude Code: rules/**/*.md, commands/, skills/, agents/
install .agents workflows flat    # Antigravity: rules/, workflows/, skills/, agents/
echo "OK: $(ls .claude/skills | wc -l) skill (.claude), $(ls .agents/skills | wc -l) skill (.agents)"
