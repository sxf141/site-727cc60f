# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-11-30 · Maker chose build: Visa facts and planner behavior are correct end to end: (1) Policy dataset, home quick-reference table, and checks/measure-policy.mjs agree with ground truth ve — why: QA run_569ef6b7-b1d blocked on five frontend defects. I re-verified the two disputed visa facts live before deciding: gov.uk entry advice and the Wikipedia 'Visa policy of mainland China' wikitext (fetched 2026-11-30) both list the UK (Brit (from run_569ef6b7-b1d-infra-qa)
- 2026-11-30 · Policy ground truth for the dataset, verified against gov.uk foreign-travel-advice/china and the Wikipedia "Visa policy of mainland China" wikitext on 2026-11-30: the US is NOT on any China visa-free list (only 240-hour  — why: QA run_569ef6b7-b1d proved the tool wrong in both dangerous directions (told UK holders visa-required, told Indian visitors they are visa-free); both facts were re-verified live before this entry replaced the older (US-and-UK-excluded) claim. (from run_569ef6b7-b1d-infra-qa)
- 2026-11-30 · Site measurement lives only in components/AnalyticsTags.tsx (layout-level, renders null): it reads lib/site-config.json analyticsTags and appends the GA4/Clarity/Cloudflare/Plausible tags on the production build only (is — why: Shipsite keeps analyticsTags current from the owner's settings, so an id change needs no code edit; the repair brief forbids tags on previews (a "missing GA4 on preview" observation is by design, not a defect), and run_qa_checks' data-lines check reads this ex (from run_569ef6b7-b1d)
- 2026-11-29 · Maker chose build: The home quick-reference policy table, the policy dataset, the site's own checks and the tool all agree on the truthful US answer, and every check passes: for a — why: QA run_ad10e7f1-ecc-infra-qa blocked on one factual blocker: the shipped table/dataset teaches US passports a 30-day unilateral exemption the tool truthfully refuses, the measure-policy guard asserts that same wrong answer, and verify-live (from run_ad10e7f1-ecc-infra-qa)
- 2026-11-29 · Maker chose build: All four launch-tool blockers clear and the two missed promises land: (1) the home page / renders a trip-planner tool surface — a [data-capability="trip-planner — why: QA blocked on two frontend defects (no trip-planner tool surface on / so the platform real-use step for trip-planner cannot start; the displayed share link on a shared-link load re-copies a dead ?days= link with href at the bare root). The (from run_c6fc2206-e12-infra-qa)
- 2026-11-29 · diff-2 "按护照过滤的速查表" is a shipped product promise: the home page's policy-at-a-glance section must contain a filterable per-passport-country table (pick country → exemption type, max days, check date per row), not prose al (from run_c6fc2206-e12-infra-qa)

## Open issues
_(none yet)_

## Lessons
- 2026-11-29 · checks/verify-live.mjs must scope every [data-tool-output] locator to its tool root (toolRoot.locator('[data-tool-output]')), never page-wide: the home page now embeds both tools, so a page-wide locator resolves to 2 ele — why: QA run_ad10e7f1-ecc-infra-qa reproduced the exit-1 crash in chromium and webkit; any new embedded tool breaks a page-wide locator again. (from run_ad10e7f1-ecc-infra-qa)
- 2026-11-29 · The platform's real-use script looks for tool surfaces by [data-capability="<tool-name>"] on the home page / — every tool the done criteria name must have its surface block on /, not only behind its nav route (trip-plann (from run_c6fc2206-e12-infra-qa)
- 2026-11-29 · check_design 的「components」验收项读的是文档正文（prose）里的英文控件规范，不是 design_system.components 字段——正文里必须有一节列出 primary button、secondary button、not-ready (disabled) state、upload area、input、select (dropdown)、slider 及各自状态（hover/pressed/foc — why: 本站试了 9 种字段名/键名组合全部失败，最后在 prose 第 5 节写英文控件规范一次通过（2026-11 轮次 3）。 (from run_a0359574-1a2-design)
