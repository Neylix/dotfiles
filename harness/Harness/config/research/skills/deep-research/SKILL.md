---
name: deep-research
description: Runs multi-source web research on a question, covering articles, forums, video transcripts, papers, and official data, then answers with cited findings in chat. Use for deep dives, comparisons, market scans, literature reviews, fact-finding, or any request that needs more than a quick search.
license: MIT
compatibility: opencode
---

# Deep research

Turn a question into a scoped plan, gather evidence from several source types, check the claims, and answer with links in chat. Do not write or offer a report here. The `research-report` skill handles reports when the user asks for one.

## 1. Scope the question

Restate the question in one sentence and list the assumptions you will use.

Ask when the conclusion depends on a fact you do not have. Group the questions in one call when possible, each with concrete options and a default. Do not ask for facts you can find in the files or with one quick search. If the user says "just research" or wants speed, state your assumptions and proceed with these defaults: last 24 months, global, 15 to 25 sources, an answer of one to two pages.

Split the request into sub-questions that can be answered with evidence. Write down what would change the conclusion before you search. This keeps you from collecting only sources that confirm the first idea. Treat 3 to 7 sub-questions as a starting point, not a quota.

## 2. Search breadth first

Start with short, broad queries, then narrow. Run query variants in parallel: plain language, expert terms, product or author names, `site:` filters, exact phrases in quotes, and year terms. Search in more than one language when the topic is local.

Stop expanding a branch when several new results repeat sources you already have. If results are thin, change the angle or the source type instead of repeating the same query.

Use `websearch` for discovery and `webfetch` for pages. When those fail, use the fallbacks in `references/sources.md`. Use `browse` for pages that plain HTTP cannot read or that need the user's session. Read the `browse` skill before using its tools.

## 3. Go deep on primary sources

Prefer the source that owns the claim: the paper, official docs, filing, release notes, original video, or author's post. A blog that summarizes a paper is a pointer, not evidence. Fetch the original and cite it.

For scientific and medical questions, use the academic APIs in `references/academic-sources.md`. OpenAlex finds works and citation counts, Semantic Scholar returns metadata and abstracts, arXiv covers preprints, and PubMed or Europe PMC covers biomedical work. Cite the DOI or the source URL, not a search page. Check whether a paper is a preprint, retracted, or superseded before relying on it.

Platform-specific methods for Reddit, Hacker News, YouTube, GitHub, social posts, and podcasts live in `references/sources.md`. Read that file when you need a fallback or a platform method.

### Browser fallback

Use `browse` when `webfetch`, `ddgs extract`, `r.jina.ai`, and the APIs above cannot read a page. It runs JavaScript, keeps existing logins, and gets past blocks that stop plain HTTP clients.

- A 401, 403 or 429 response, a consent wall, a JavaScript shell, or a page with almost no text is a trigger to try the browser, not proof that the page is unreadable.
- Before writing "blocked" or "not verified" for a source that matters, call `browse.status`. If it reports a browser reconnecting, wait a few seconds and check once more. If there is no usable browser, pass its `nextStep` to the user and continue with other sources. Label search snippets as snippets.
- Use `handoff` for a login, 2FA, captcha, or payment wall, then wait. Follow the browse skill's captcha rule and never retry-loop a blocked site.
- Reuse one tab for several pages and close tabs when done. Do not keep more than 5 tabs open.
- After reading a blocked page in the browser, note that it was read in the browser and give the canonical URL.

## 4. Verify before answering

- Every material claim needs one primary source or two independent secondary sources.
- Record the publication date. Mark undated pages as undated.
- Separate fact, claim, and opinion. Name conflicts instead of averaging them.
- Do not invent a URL, quote, number, or date. If you cannot verify it, write "not verified" and say what is missing.
- Check whether a source is selling something, copies another source, or is older than the decision window.
- Run one counter-search before finishing: `<claim> criticism`, `<claim> wrong`, or `<alternative> vs <subject>`. Add what you find.
- For scientific claims, check the abstract against the full text when it is available. Note sample size, study type, and whether the paper is peer reviewed.
- Before calling a source blocked, confirm that `browse.status` was checked and the browser fallback was tried when a browser was connected.
- For deep runs, check the key claims against their sources in a fresh pass or with a fresh subagent.

## 5. Answer in chat

Reply directly in chat. Do not offer a report or ask whether to write one. Include:

- The question in one sentence.
- The main findings, each with an inline link.
- Contradictions and uncertainty.
- What you could not verify.

If the user asked for a report or a file, load the `research-report` skill and follow it. Otherwise stop after the chat answer.

## Delegation

Use the `researcher` subagent when the task has independent sub-questions. Give each one a complete brief: sub-question, scope, source types, and what would change the answer. Run them in parallel. Do not ask a researcher to write the final report.

Keep simple fact checks in the main session. A subagent costs time and context.

For deep runs, keep a scratch note with the plan, sub-questions, sources, and open gaps in `/tmp/opencode/research-<slug>.md`. Re-read it after compaction.

## Budget

Adjust effort to the question and the user's patience. These are defaults, not caps.

- Quick: 5 to 10 sources, one pass, no subagents.
- Standard: 15 to 25 sources, two or three subagents, one verification pass.
- Deep: 40 or more sources, four or more subagents, two verification passes, and explicit counter-evidence.

Stop when new searches return sources you already have. Say when you hit a paywall, rate limit, or blocked platform.
