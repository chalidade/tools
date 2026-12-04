# Publishing a guide (the Mon/Wed/Fri run)

One guide per run, English, at /guides/<folder>/. Quality over volume: a
guide that isn't genuinely useful is worse than no guide.

1. Take the first unchecked line of `QUEUE.md`. Read the tool's code and its
   registry/registry-en entries so every claim matches what the tool does
   today (formats, limits, options, button names). Never invent features,
   numbers or comparisons you can't check.
2. Look at what people search for that topic (web search) and answer that
   question in the first two sentences, with a link to the tool.
3. Pictures: real screenshots of the tool from a local build (`npm run
   build`, then Playwright against dist/ served as https://lab.covatom.com),
   desktop 1280 px wide, dark theme, cropped to the tool; JPG ~80 quality,
   `cover.jpg` 1200x630. Use a sample file you made yourself, never
   someone else's copyrighted file.
4. Write `content/guides/<folder>/index.md` like the existing guides: front
   matter (title, description 140–160 chars, date, tool, image), an opening
   answer, `{{cta}}`, numbered steps with the screenshots, tips, honest
   limits, how it works in plain words, 3–5 FAQs, `{{cta}}` at the end.
   About 900–1400 words. Plain, specific sentences; no hype.
5. `node scripts/guides.mjs` after a build and check the page renders.
6. Tick the queue line, add a line to CHANGELOG.md, open a PR, merge it once
   CI passes, then ask Google to index the new URL.
7. Add a Google Calendar event for the owner the next day at 19:00 WIB:
   "Share guide: <title>", with the URL and ready-to-paste text for the
   places that fit (Reddit sub, Dev.to/Hashnode/Medium with canonical URL,
   Threads/X). The owner posts; the routine never posts outside the repo.
