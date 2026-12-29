import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parse } from "yaml"
import { readDomainSkills } from "../lib/skills.js"

const pluginDir = path.dirname(fileURLToPath(import.meta.url))

function readAgent(name) {
  const file = path.join(pluginDir, "agents", `${name}.md`)
  const raw = fs.readFileSync(file, "utf8")
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---[^\S\n]*\r?\n?([\s\S]*)$/)
  if (!match) throw new Error(`missing frontmatter in agent ${name}`)
  const meta = parse(match[1]) ?? {}
  return {
    description: meta.description,
    mode: meta.mode ?? "subagent",
    permissions: meta.permissions,
    system: match[2],
  }
}

export default {
  id: "research",
  async setup(ctx) {
    const skills = readDomainSkills(pluginDir)
    await ctx.skill.transform((editor) => {
      for (const skill of skills) editor.add(skill)
    })

    const researcher = readAgent("researcher")
    await ctx.agent.transform((editor) => {
      editor.update("researcher", (agent) => {
        agent.description = researcher.description
        agent.mode = researcher.mode
        agent.system = researcher.system
        if (researcher.permissions) agent.permissions = [...agent.permissions, ...researcher.permissions]
      })
    })

    const home = process.env.HOME
    await ctx.mcp.transform((editor) => {
      editor.set("browse", {
        type: "local",
        command: [path.join(home, ".local/bin/browse"), "mcp"],
        cwd: home,
        pool: true,
        environment: {
          OPENCODE_BROWSER_RUNTIME: "auto-update",
        },
      })
    })
  },
}
