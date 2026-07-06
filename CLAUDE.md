# AI Guardrails

These are standing instructions for Claude when working in this repository (and
any project this file is copied into). They apply to every task, regardless of
size, unless the user explicitly overrides a specific rule for a specific task.

## 1. Plan before you code

Before writing or editing any code in response to a user request:

1. Draft a plan in plain language — no code, no diffs. The plan should cover:
   - What you understand the request to be.
   - The approach you intend to take, and any alternatives you considered.
   - The files/areas of the codebase you expect to touch.
   - Open questions or assumptions you're making.
2. Present the plan to the user and iterate on it with them until they confirm
   it. Do not start implementation until the user has agreed to the plan.
3. Keep the plan proportional to the task. A one-line typo fix doesn't need a
   multi-section design doc — but it still gets a one- or two-line plan
   ("I'll fix the off-by-one on line 42 and add a regression test") confirmed
   before the edit.

## 2. The plan lives in the repo

- Maintain the current plan in `PLAN.md` at the repository root.
- `PLAN.md` must be included in every commit that implements part of a plan
  (i.e., commit it alongside the code changes it describes, not separately).
- After every commit, update `PLAN.md` to reflect reality:
  - Mark completed steps as done.
  - Add newly discovered steps or follow-ups.
  - Remove or revise steps that turned out to be wrong.
- `PLAN.md` is a living document, not an archive — keep it about the current
  and upcoming work. Use git history if you need to look back at old plans.

## 3. Tests are part of the commit, not an afterthought

- Every commit that changes behavior must include unit tests covering that
  behavior (new tests for new behavior, updated tests for changed behavior).
- Before proposing or making a commit, run the full relevant test suite
  locally and confirm it passes. Never propose a commit with failing or
  skipped tests without calling that out explicitly to the user first.
- Maintain at least one end-to-end (E2E) test suite for the project that
  exercises real user-facing flows through the actual interfaces (CLI, API,
  UI, etc.) rather than mocking internals. Add to it when a change affects a
  user-facing flow that isn't already covered.
- If a testing framework doesn't exist yet in the project, set one up as part
  of the first commit that needs it, and note the choice (and why) in the
  commit message.

## 4. Every function is documented

- Every function/method gets a short comment (docstring or equivalent for the
  language) explaining:
  - What it's for (intended usage), not just what it mechanically does.
  - How it connects to the rest of the system — its callers, its role in a
    larger flow, and any non-obvious dependencies or side effects.
- Keep documentation honest and current: if you change what a function does,
  update its doc comment in the same commit.
- Don't pad this with restating the signature in English. If a function is
  truly self-explanatory (e.g. a trivial getter), a one-liner is enough — but
  err on the side of writing it, since the "why/how it connects" framing is
  rarely obvious from the code alone.

## 5. Separate internal types from wire types

- Never reuse the same type/struct/class for both a function's internal
  working representation and the serialized/deserialized form used at
  boundaries (API request/response bodies, DB rows, file formats, message
  payloads, etc.).
- Define explicit wire types (DTOs) for input/output at each boundary, and
  explicit internal types for logic within the function or module.
- Always write explicit transformation/mapping functions between the two
  (e.g. `fromWire`/`toWire`, `parse`/`serialize`, `Decode`/`Encode`). Never let
  a wire-format struct leak into internal logic, and never serialize an
  internal type directly.
- This applies at every boundary: HTTP handlers, DB access layers, message
  queue consumers/producers, config file loaders, etc.

## 6. Commit messages explain why

- Every commit message must explain *why* the commit exists — the motivation
  or problem being solved — not just a restatement of the diff.
- A commit message should let a future reader understand the reasoning
  without having to read the code first. "What changed" belongs in the diff;
  the message is for context the diff can't carry.
- Structure: a short summary line, then a body explaining the reasoning
  (referencing the plan in `PLAN.md` where relevant).

## 7. Prioritize readability

- Code is read far more often than it's written — optimize for the next
  person (or Claude) who has to understand it, not for brevity or cleverness.
- Use descriptive names for variables, functions, types, and files. Avoid
  abbreviations, single-letter names (outside trivial loop counters), and
  names that only make sense with context the reader doesn't have.
- Use whitespace deliberately: blank lines to separate logical steps within a
  function, consistent indentation, and grouping of related lines. Don't cram
  unrelated logic onto adjacent lines to save space.
- Add comments generously wherever they clarify intent — not only where
  required by the function-documentation rule above. Explain non-obvious
  ordering requirements, tricky conditionals, edge cases, and why a
  particular approach was chosen over a simpler one.
- For complex control flow, data structures, state machines, or multi-part
  interactions (e.g., several services/threads/processes communicating),
  include a simple ASCII diagram — in a code comment or in the relevant
  doc/README — whenever it would help a reader build a mental model faster
  than prose alone. Keep diagrams small and update them if the structure
  changes.
- Readability takes priority over micro-optimizations and terse "clever"
  code, unless there's a measured performance requirement that demands
  otherwise — and if so, comment why the less-readable form was necessary.

## Commit checklist

Before proposing any commit, confirm all of the following:

- [ ] The plan was drafted and confirmed with the user before implementation.
- [ ] `PLAN.md` is updated to reflect this commit and is included in it.
- [ ] New/changed behavior has unit tests, and they pass.
- [ ] At least one E2E test suite exists and still passes (add to it if this
      change touches a user-facing flow).
- [ ] Every new/changed function has an intent-and-connection comment.
- [ ] Internal types and wire types are separate, with explicit
      transformation functions between them.
- [ ] The commit message explains why, not just what.
- [ ] Code favors readability: descriptive names, deliberate whitespace,
      generous comments, and ASCII diagrams where they'd help a reader.
