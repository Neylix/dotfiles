# Source recipes

Load this file for platform-specific access or when `websearch` and `webfetch` fail.

## Web access fallbacks

- Search: `uvx --from ddgs ddgs text -q "<query>" -m 10`. No account.
- Page extraction: `webfetch` first. If the page is JavaScript-heavy, paywalled, or returns little text, try `uvx --from ddgs ddgs extract -u "<url>"` or `https://r.jina.ai/<url>`.
- A 403 or 429 is a trigger to try another route, not a final verdict.
- Browser fallback: use the `browse` MCP server and read its skill first. Check `browse.status` before calling a page blocked. Use `handoff` for logins, 2FA, captchas, and payment walls. Close tabs when done.

## Source table

| Source | How to access | Notes |
| --- | --- | --- |
| Articles, blogs, docs | `websearch`, then `webfetch` | If the page is JS-heavy, paywalled, or returns little text, fetch `https://r.jina.ai/<full-url>` or run `uvx --from ddgs ddgs extract -u "<url>"`. |
| Reddit | `websearch` with `site:reddit.com <terms>` | Direct JSON endpoints often return 403. If a thread matters, try `browse` as soon as plain HTTP fails. Use search snippets only after `browse.status` shows no usable browser, and mark the claim as anecdotal. |
| Hacker News | `https://hn.algolia.com/api/v1/search?query=<terms>&tags=story` | Comments live at `https://hn.algolia.com/api/v1/items/<id>`. |
| GitHub | `gh search repos "<terms>"`, `gh search issues "<terms>"`, or the REST API | Read the issue and the linked fix, not only the title. |
| YouTube and other videos | `uvx yt-dlp "ytsearch10:<terms>" --flat-playlist --print "%(title)s (%(id)s)"` | Transcript: `uvx yt-dlp --skip-download --write-auto-subs --write-subs --sub-langs "en.*,fr.*" --sub-format vtt -o "/tmp/opencode/yt-%(id)s.%(ext)s" "https://youtu.be/<id>"`, then read the `.vtt` file. |
| X, LinkedIn, Instagram, TikTok | `websearch` with `site:` and secondary coverage | No free API. Use `browse` for public posts when the user is logged in, and secondary coverage otherwise. Treat posts as opinions, not proof. Never claim you watched a video or read a private post unless you did. |
| Podcasts | Search for the episode page and transcript | Fetch the transcript if the show publishes one. Otherwise use the show notes and mark the information as second-hand. |

## Video and social notes

YouTube may return 429 or require a JavaScript runtime. If the transcript fails, open the video in `browse` and read the transcript panel, or use the description, chapters, comments, and search snippets. Say when the transcript was unavailable. Auto-captions garble names and numbers, so check those against another source.

Reddit, X, and LinkedIn block unauthenticated scraping on many networks. When a thread matters, try `browse` before settling for search snippets. If `browse.status` shows no browser, say so instead of pretending the source was read.
