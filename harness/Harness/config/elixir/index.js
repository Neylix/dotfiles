import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { readSkills } from "../lib/skills.js"

const pluginDir = path.dirname(fileURLToPath(import.meta.url))
const skillsDir = path.join(pluginDir, "vendor/claude-elixir-phoenix/targets/opencode/skills")

export default {
  id: "elixir",
  async setup(ctx) {
    if (!fs.existsSync(skillsDir)) {
      console.warn(`[elixir] skills directory missing: ${skillsDir}. Run: git submodule update --init --recursive`)
    }
    const skills = readSkills(skillsDir)
    await ctx.skill.transform((editor) => {
      for (const skill of skills) editor.add(skill)
    })

    const tidewaveUrl = process.env.TIDEWAVE_URL || "http://localhost:4000/tidewave/mcp"
    await ctx.mcp.transform((editor) => {
      editor.set("tidewave", { type: "remote", url: tidewaveUrl })
    })
  },
}
