import fs from "node:fs"
import path from "node:path"
import { parse } from "yaml"

export function readSkills(skillsDir) {
  if (!fs.existsSync(skillsDir)) return []
  return fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => readSkill(path.join(skillsDir, entry.name)))
    .filter(Boolean)
}

export function readDomainSkills(pluginDir) {
  return [
    ...readSkills(path.join(pluginDir, "skills")),
    ...readSkills(path.join(pluginDir, ".agents", "skills")),
  ]
}

function readSkill(skillDir) {
  const file = path.join(skillDir, "SKILL.md")
  if (!fs.existsSync(file)) return null

  const raw = fs.readFileSync(file, "utf8")
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---[^\S\n]*\r?\n?([\s\S]*)$/)
  if (!match) return null

  const meta = parse(match[1]) ?? {}
  const id = path.basename(skillDir)
  const skill = {
    id,
    name: meta.name ?? id,
    path: file,
    content: match[2],
  }
  if (meta.description) skill.description = meta.description
  const autoinvoke = meta.metadata?.["opencode/autoinvoke"]
  if (typeof autoinvoke === "boolean") skill.autoinvoke = autoinvoke
  else if (meta["disable-model-invocation"] === true) skill.autoinvoke = false
  return skill
}
