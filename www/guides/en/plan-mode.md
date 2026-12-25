# When is plan mode worth using?

I often use plan mode to explore a repository while keeping the files untouched. Sometimes I ask one model to develop a plan and another to implement it.

These are two separate decisions. As I described in [Do We Need Plan Mode?](/2026-11/3_21-49/), I sometimes hand a plan from Opus or Sonnet to a different model without switching modes at all.

## How much planning does the task need?

- **One failing test and a clear fix.** Ask for a small patch and a rerun of the test. A long written plan adds another document to review.
- **An unfamiliar repository.** Start with a read-only investigation. Ask where the behavior starts, which files depend on it and how to reproduce the issue. Check the tool's actual permissions before relying on it to prevent edits.
- **A change across modules.** Save the decisions and acceptance checks in a file. Have the implementation model flag any assumption that conflicts with the code before proceeding.

## A prompt for an investigation

> Trace how a selected filter gets from the URL into the results. Identify the first place the selection is lost after a reload. Cite the relevant files, propose the smallest fix and give me one test that fails today. Leave the files unchanged.

Read the answer before authorizing edits. If it names three possible causes, ask which observation would distinguish them. That answer is often more useful than a longer task list.

See [Claude Code workflows](https://code.claude.com/docs/en/common-workflows) and the [notes on the Claude Code tutorial](/2026-10/29_10-09/).
