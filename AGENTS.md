# Event modeling sessions

This app is event modeled on an eventmodelers.ai board. The board agent is `@eventmodelers/cli`. In an Amp orb it runs on the owner's Anthropic subscription through Claude Code, which `.agents/setup` installs.

## Credentials

The agent reads four Amp secrets from the environment:

- `CLAUDE_CODE_OAUTH_TOKEN` (personal scope), from `claude setup-token`
- `EVENTMODELERS_TOKEN` and `EVENTMODELERS_ORGANIZATION_ID` (personal scope)
- `EVENTMODELERS_BOARD_ID` (project scope)

If a secret was added after the orb started, run `amp orb restart-processes` before you start the agent. Never print the secret values.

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

Link them into `~/.config/amp/skills`, not `~/.claude/skills`, which the board agent's Claude Code would load a second time. Skills run in the Amp thread use Amp's model, not the Anthropic subscription. They reach the board over its REST API with the `EVENTMODELERS_*` secrets.
