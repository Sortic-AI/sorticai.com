# SEO link map

Last updated: 2026-12-08

## Rules

- Home links to Platform, Agents, Fields and Skill.
- The agents index links to every agent. Free IP Sentinel opens `/skill/`.
- The agents index links to Fields.
- Each agent detail links to Agents, the intellectual property field, and Contact.
- Skill links to Platform.
- About and Contact are in the footer of every page.
- Every page is within 3 clicks of Home.
- `/investors` stays noindex and out of the sitemap, llms.txt, llms-full.txt and agents.json.
- `/reg-radar` stays noindex. The agent page is `/agents/reg-radar/`.
- `/agents/free-ip-sentinel` redirects to `/skill/`.

## Deferred

The A2A agent card at `/.well-known/agent-card.json` is deferred. No agent has a public callable endpoint, so the file is not published.

## Measurement

Lighthouse SEO is measured on the live-variant build. The preview build is noindex and disallow-all, so a crawlable SEO score cannot pass there. `/investors` and `/reg-radar` stay noindex in both builds and are covered by Playwright and axe.
