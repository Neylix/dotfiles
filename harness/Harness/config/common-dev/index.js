import path from "node:path"
import { fileURLToPath } from "node:url"
import ponytail from "@dietrichgebert/ponytail"
import { readDomainSkills } from "../lib/skills.js"

const pluginDir = path.dirname(fileURLToPath(import.meta.url))

export default {
  id: "common-dev",
  async setup(ctx) {
    await ponytail.setup(ctx)

    const skills = readDomainSkills(pluginDir)
    await ctx.skill.transform((editor) => {
      for (const skill of skills) editor.add(skill)
    })

    const apiKey = process.env.CONTEXT7_API_KEY
    await ctx.mcp.transform((editor) => {
      editor.set("context7", {
        type: "local",
        command: [
          "npx",
          "-y",
          "@upstash/context7-mcp",
          ...(apiKey ? ["--api-key", apiKey] : []),
        ],
      })
    })
  },
}
