# Commit conventions

`script-git.sh` configures the repository-local git workflow:

- Writes `.gitmessage` (commit template) and installs `.githooks/commit-msg`.
- Sets `core.hooksPath` to `.githooks`.
- Sets local config: `commit.verbose`, `merge.ff false`, `pull.ff only`.
- Creates aliases: `lg`, `marks`, `undo-soft`.

## Commit message format

Header:

```
<type>(<scope>): <summary>
```

- type: `feat | fix | refactor | test | docs | chore | build | revert`
- scope: `core | contract | bridge | ea | runner | ui | docs | repo`
- summary: imperative, lowercase, no trailing period, header ≤ 72 chars

Body (required lines):

```
What: <what changed, file or module level>
Why: <why, not a restatement of the diff>
Verified: <commands actually run and their result>
Not verified: <what was not checked (write "nothing" if truly nothing)>
Rollback: <safe to revert alone | depends on <hash> | revert together with <hash>>
```

The commit-msg hook validates the header and the required body lines.

## Usage

```bash
git add -A
git commit   # opens editor pre-filled from .gitmessage
```
