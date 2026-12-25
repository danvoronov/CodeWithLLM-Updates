# Who builds both the model and the coding agent?

The model proposes the next step. The software around it, often called a harness, supplies the files, tools, permissions and session history. Changing either can change the result of the same coding task.

## Model and agent pairs

The [October comparison](/2026-10/20_11-32/) covers the wider market. These six pairs are starting points for testing a model in its maker's own software. A client may also support other models.

| Developer | Model family and agent |
| --- | --- |
| Anthropic | Claude in [Claude Code](https://code.claude.com/docs/en/overview) |
| OpenAI | GPT in [Codex](https://developers.openai.com/codex/models) |
| Google | Gemini in [Antigravity](https://antigravity.google/) |
| DeepSeek | DeepSeek in [DeepSeek Harness](https://www.deepseek.com/en/harness/) |
| Z.ai | GLM in [ZCode](https://zcode.z.ai/en) |
| Moonshot AI | Kimi in [Kimi Code](https://www.kimi.com/code/) |

## How to isolate the difference

Say an agent changes the right function but misses the test next to it. Look at which files the agent opened. Did it find the test? Did it have permission to run it? Did the test output make it back into the conversation?

If the same model is available through two clients, run it against the same revision with the same prompt and permissions. Then keep the client fixed and change only the model. Record which files each run read and which tests it ran. This makes a missing tool or a context problem easier to spot.

Check [subscription limits](/guides/pricing/) separately. The same model name in two apps does not guarantee that a single subscription covers both.
