---
name: research-report
description: Writes a cited Markdown research report to reports/ from findings already in the conversation or from new research. Use when the user asks for a report, a written synthesis, a memo, or a file in reports/.
license: MIT
compatibility: opencode
---

# Research report

Write a cited report when the user asks for one. Do not offer a report during a normal answer.

## Before writing

- If the conversation already contains the evidence, use it. Re-check any claim that is uncertain or undated.
- If the evidence is missing or thin, load and follow the `deep-research` skill first.
- Read the `AGENTS.md` of the destination folder when one exists and follow its local rules, including source policy, writing language, and file map updates.

## Where to save

Save to `reports/<slug>-YYYY-MM-DD.md` in the workspace unless the user gives another path. Use an existing topic folder when the research belongs to one. Do not modify an existing report unless the user asks.

The slug is short, lowercase, and hyphenated. Use the current date.

## Structure

- Title, date, and the question in one sentence.
- TL;DR, at most five bullets.
- Scope and method, including what was not covered.
- Findings by sub-question, each with inline links.
- Contradictions and uncertainty.
- Source table with title, type, URL, date, and why each source matters.
- Open questions and suggested next steps.

## Rules

- Cite every material claim with an inline link.
- Give the publication date of each source. Mark undated pages as undated.
- Separate fact, claim, and opinion. Name conflicts instead of averaging them.
- Never invent a URL, quote, number, or DOI. Write "not verified" when a claim cannot be checked.
- Mark preprints, press releases, vendor pages, and anecdotes as such.
- Write in the user's language unless the destination folder or the user says otherwise.
- For a scientific report, record the DOI, study type, and peer-review status for each paper.

## Revision

After drafting and before saving, load the writing skill for the report language:

- French: `humaniseur-fr`
- English: `humanizer`

Apply the skill to the report prose. For French, run one pass only, keep the soutenu register, and do not add personality, opinions, first person, or regional slang. Keep citations, numbers, dates, quotes, URLs, headings, and code unchanged. Verify every changed number or quote against its source.

Do not load these skills when no report is being written.

## After writing

Reply in chat with a short summary and the file path. Do not paste the whole report unless the user asks.

If the destination folder has an index or a source list, update it when the local rules require it.
