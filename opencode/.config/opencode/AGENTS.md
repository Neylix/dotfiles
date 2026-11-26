# Global instructions

## Unslop skill

The `unslop` skill contains the mandatory rules for all writing. It is installed with `disable-model-invocation: true`, so it does not appear in the available skills list. It is still registered and loadable by exact ID. Load it with `skill({ id: "unslop" })` at these moments, before writing anything else:

- At the start of every session.
- After every context compaction.
- After a revert, undo, or any other event that removes conversation content.
- Whenever the unslop rules are no longer present in context.

Use the exact skill ID `unslop`. Do not skip it because it is missing from the available list. Perform the tool call rather than only acknowledging this instruction. When the rules are already in context, do not load the skill again.

Apply the rules to all writing: responses, plans, commit messages, pull request descriptions, documentation, code comments or anywhere else.
