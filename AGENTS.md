# Event modeling sessions

This app is event modeled on an eventmodelers.ai board. The board agent is `@eventmodelers/cli`. In an Amp orb it runs on the owner's Anthropic subscription through Claude Code, which `.agents/setup` installs.

## Credentials and board

The agent reads two Amp secrets and two Amp environment variables:

- `CLAUDE_CODE_OAUTH_TOKEN` (secret, personal scope), from `claude setup-token`
- `EVENTMODELERS_TOKEN` (secret, personal scope, and also project scope for the MCP server below)
- `EVENTMODELERS_ORGANIZATION_ID` (environment variable, personal scope)
- `EVENTMODELERS_BOARD_ID` (environment variable, project scope)

The organization and board IDs are not secrets. Read and pass them like any other value. If a secret or variable was added after the orb started, run `amp orb restart-processes` before you start the agent. Never print the secret values. When the token is rotated, update both `EVENTMODELERS_TOKEN` secrets.

## Start the board agent

Run the agent as a supervised orb service, so it survives Amp CLI restarts:

```bash
mkdir -p ~/emagent && cd ~/emagent && amp orb service start eventmodelers --command 'cd ~/emagent && npx -y @eventmodelers/cli run --modeling --non-interactive --name amp-orb'
```

The board's Prompts panel then shows "agent connected · modeling". People drive the session from the board with prompts, chat or voice. The agent proposes changes and waits for a yes; add `--standalone` to let it act on board changes by itself. Read its activity with `amp orb service logs eventmodelers`, run from `~/emagent`.

## Use the modeling skills in the Amp thread

The first run installs about 60 skills (`/timeline`, `/wdyt`, `analyze-code-base`, the `eventmodeling-*` steps) into `~/.eventmodelers/kit/.claude/skills`. To load them in Amp too, link them and reload the configuration:

```bash
mkdir -p ~/.config/amp/skills && for d in ~/.eventmodelers/kit/.claude/skills/*/; do n=$(basename "$d"); [ -e ~/.config/amp/skills/$n ] || ln -s "${d%/}" ~/.config/amp/skills/$n; done
```

Link them into `~/.config/amp/skills`, not `~/.claude/skills`, which the board agent's Claude Code would load a second time. Skills run in the Amp thread use Amp's model, not the Anthropic subscription.

The skills are written for Claude Code. In Amp, a call to `mcp__eventmodelers__<tool>` means `<tool>` from the `eventmodelers` module, called through `code_exec`. Their `connect` step is already satisfied: take the board and organization IDs from the environment variables above and the token from the MCP server, and don't write `.eventmodelers/config.json`, `.mcp.json` or `.claude/settings.local.json`.

## Reach the board through the MCP server

This project registers the eventmodelers MCP server (`https://api.eventmodelers.ai/mcp`) as a project-scope remote MCP server in Amp. It authenticates with the project secret `EVENTMODELERS_TOKEN` as a bearer token. Its tools are in the `eventmodelers` module; find them with `tool_search` and call them through `code_exec`. Most tools take a `boardId`. `code_exec` can't read environment variables, so read `$EVENTMODELERS_BOARD_ID` in a shell first and write its value into the code.

Prefer the MCP tools over curl for every board read and write. They place elements in the right lane, create slices and screens in one call, and validate a chapter on the server. Use the REST API with curl only for an endpoint the MCP server doesn't offer. If the token is rotated, register the server again with the same secret name, because Amp copies the secret's value when it registers the server.
