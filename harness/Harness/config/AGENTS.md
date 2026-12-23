# Harness config

This directory holds OpenCode plugins grouped by domain. From the dotfiles root, `stow -t ~ harness` installs the directory at `~/Harness/config`.

Each domain subdirectory is a local OpenCode V2 plugin. A project enables the domains it needs by listing their directories in `plugins` in its `opencode.jsonc`:

```jsonc
{
  "plugins": [
    "{env:HOME}/Harness/config/common-dev",
    "{env:HOME}/Harness/config/elixir"
  ]
}
```

A domain that is not listed is not loaded. Paths must be absolute or start with `{env:HOME}`, because `~/...` is treated as an npm package and fails to load. A relative path in `plugins` resolves from the config file.

## Domains

- `common-dev`: calls the `setup()` of the npm plugin `@dietrichgebert/ponytail`, registers the skills in `common-dev/skills/` (currently the local `git-cleanup`) and `common-dev/.agents/skills/`, then registers the `context7` MCP server with `npx -y @upstash/context7-mcp`. The API key comes from `CONTEXT7_API_KEY` when that variable is set.
- `elixir`: registers the skills from the checkout `vendor/claude-elixir-phoenix/targets/opencode/skills`, then the `tidewave` MCP server using `TIDEWAVE_URL` for its URL, defaulting to `http://localhost:4000/tidewave/mcp`.
- `research`: registers the local skills `deep-research` and `research-report` from `research/skills/`, the npx-managed skills `humanizer` and `humaniseur-fr` from `research/.agents/skills/`, the `researcher` subagent from `research/agents/researcher.md`, then the `browse` MCP server with `~/.local/bin/browse mcp` and `cwd` set to `$HOME`.

`readDomainSkills()` from `lib/skills.js` loads both `<domain>/skills/` and `<domain>/.agents/skills/`. It reads the frontmatter and sets `path` so supporting files resolve.

## Skills installed with npx skills

Global installs (`npx skills add ... -g`) write to `~/.agents/skills`, which OpenCode discovers in every project. Keep only skills wanted everywhere at global scope. A skill meant for one domain must not stay globally installed.

Each domain is its own `npx skills` project. Run the CLI from the domain directory. `skills.config.yaml` defaults the agent to `opencode` and disables gitignore changes so installed files stay committed in the dotfiles.

```sh
cd harness/Harness/config/<domain>
npx skills add <source> --skill <id> -p -y
npx skills update -p -y
```

`add` writes the skill to `<domain>/.agents/skills/` and the lock to `<domain>/skills-lock.json`. Commit both in the dotfiles. `git pull` is enough on another machine; `npx skills install -p -y` restores them from the lock if `.agents/skills` is missing.

Update every domain that has a lock file:

```sh
for lock in harness/Harness/config/*/skills-lock.json; do
  (cd "$(dirname "$lock")" && npx skills update -p -y)
done
```

To move a skill currently installed globally into a domain, remove the global install with `npx skills remove --global <id> -y`, then add it back from its upstream source in the domain directory with project scope. Do not copy the global directory for skills that upstream still maintains, because the copy loses `npx skills update`. For a skill whose upstream no longer ships it, like `git-cleanup`, keep the copy in `<domain>/skills/` as a local vendored skill.

## Setup on another machine

```sh
cd ~/.dotfiles
git submodule update --init --recursive
stow -t ~ harness
npm --prefix harness/Harness/config install
```

`npm install` creates `node_modules` at the root of `config`, ignored by git. To limit the elixir checkout to the directory it uses:

```sh
git -C harness/Harness/config/elixir/vendor/claude-elixir-phoenix sparse-checkout set targets/opencode
```

## Add a domain

Create `<domain>/index.js` with a default export:

```js
export default {
  id: "domain-name",
  async setup(ctx) {
    // registrations
  },
}
```

The directory is loaded through its `index.js`. npm dependencies for domains go in `package.json` at the root of `config`, then run `npm install`.

Registrations use the `ctx` transforms:

- MCP: `await ctx.mcp.transform((editor) => editor.set("name", { type: "remote", url: "https://..." }))`. A local server takes `{ type: "local", command: ["npx", "-y", "package"], environment: { KEY: "value" } }`.
- Skills: `await ctx.skill.transform((editor) => editor.add({ id, name, description, path, content }))`. `path` is the absolute path to the `SKILL.md` on disk so neighboring `references/` and `scripts/` resolve, and `content` is the Markdown body without frontmatter. Use `readDomainSkills()` from `lib/skills.js` to load both `<domain>/skills` and `<domain>/.agents/skills`, or `readSkills(dir)` for another directory.
- Agents: `await ctx.agent.transform((editor) => editor.update("name", (agent) => { agent.description = "..."; agent.mode = "subagent"; agent.system = "..." }))`. `editor.update` creates the agent when it does not exist.
- Commands: `await ctx.command.transform((editor) => editor.add({ name, description, execute }))`.
- Other plugins: the V2 API cannot load a plugin from another plugin. For a V2 plugin that exports an object with `id` and `setup`, import its default export and call `await plugin.setup(ctx)`, as `common-dev` does for ponytail. Otherwise, add the package directly to `plugins` in the project config.

## Updates

Local plugins and skills update with a `git pull` of the dotfiles on other machines. OpenCode reloads local plugins at startup or after `/reload`; use `opencode service restart` if a change is not picked up.

The elixir repo is a submodule tracking `main`. To move it to the latest upstream commit:

```sh
git submodule update --remote harness/Harness/config/elixir/vendor/claude-elixir-phoenix
```

Then commit the new pointer in the dotfiles. On another machine, `git pull && git submodule update --recursive` brings the submodule in line. `git config submodule.recurse true` makes a plain `git pull` update submodules too.
