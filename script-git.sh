#!/bin/sh
# Nuta git setup. Run once from the repository root. Safe to run again.
# Local config only: it never touches your global git settings and never pushes.
set -eu

git rev-parse --git-dir >/dev/null 2>&1 || {
    echo "error: not inside a git repository" >&2
    exit 1
}

mkdir -p .githooks

# ---------------------------------------------------------------- template
cat > .gitmessage <<'EOF'


# <type>(<scope>): <summary>
#   type : feat | fix | refactor | test | docs | chore | build | revert
#   scope: core | contract | bridge | ea | runner | ui | docs | repo
#   summary: imperative, lowercase, no trailing period, header <= 72 chars
#
# What: what changed, file or module level
# Why: the reason, not a restatement of the diff
# Verified: commands that were actually run and their result
# Not verified: what was not checked (write "nothing" if truly nothing)
# Rollback: safe to revert alone | depends on <hash> | revert together with <hash>
EOF

# -------------------------------------------------------------------- hook
cat > .githooks/commit-msg <<'EOF'
#!/bin/sh
# Rejects commit messages that do not follow the Nuta format (see CONVENTIONS.md).
msg_file="$1"
msg="$(grep -v '^#' "$msg_file")"
header="$(printf '%s\n' "$msg" | sed -n '/./{p;q;}')"

# Let git's own generated messages through (merges and reverts).
case "$header" in
    Merge\ *|Revert\ *) exit 0 ;;
esac

fail() {
    echo "commit rejected: $1" >&2
    echo "see .gitmessage for the required format" >&2
    exit 1
}

printf '%s\n' "$header" | grep -Eq '^(feat|fix|refactor|test|docs|chore|build|revert)\((core|contract|bridge|ea|runner|ui|docs|repo)\): [a-z0-9].*[^.]$' \
    || fail "header must look like: type(scope): summary"

[ "$(printf '%s' "$header" | wc -c)" -le 72 ] || fail "header is longer than 72 characters"

for key in "What:" "Why:" "Verified:" "Not verified:" "Rollback:"; do
    printf '%s\n' "$msg" | grep -q "^$key" || fail "missing line starting with '$key'"
done
exit 0
EOF
chmod +x .githooks/commit-msg

# ------------------------------------------------------------------ config
git config --local commit.template .gitmessage
git config --local core.hooksPath .githooks
git config --local merge.ff false        # a branch merge always leaves one merge commit: one revert undoes a whole brief
git config --local pull.ff only          # never create surprise merge commits on pull
git config --local commit.verbose true   # show the diff in the editor so the message matches it
git config --local alias.lg "log --oneline --graph --decorate -25"
git config --local alias.marks "tag -n1 -l 'pre/*' 'done/*'"
git config --local alias.undo-soft "reset --soft HEAD~1"

echo "git configured for this repository."
echo "Created: .gitmessage and .githooks/commit-msg (commit them)."
