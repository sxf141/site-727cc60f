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
- 2026-11-29 · Maker chose build: The home quick-reference policy table, the policy dataset, the site's own checks and the tool all agree on the truthful US answer, and every check passes: for a — why: QA run_ad10e7f1-ecc-infra-qa blocked on one factual blocker: the shipped table/dataset teaches US passports a 30-day unilateral exemption the tool truthfully refuses, the measure-policy guard asserts that same wrong answer, and verify-live (from run_ad10e7f1-ecc-infra-qa)
- 2026-11-29 · Maker chose build: All four launch-tool blockers clear and the two missed promises land: (1) the home page / renders a trip-planner tool surface — a [data-capability="trip-planner — why: QA blocked on two frontend defects (no trip-planner tool surface on / so the platform real-use step for trip-planner cannot start; the displayed share link on a shared-link load re-copies a dead ?days= link with href at the bare root). The (from run_c6fc2206-e12-infra-qa)
- 2026-11-29 · diff-2 "按护照过滤的速查表" is a shipped product promise: the home page's policy-at-a-glance section must contain a filterable per-passport-country table (pick country → exemption type, max days, check date per row), not prose al (from run_c6fc2206-e12-infra-qa)
- 2026-11-29 · Policy ground truth used for the dataset: the US (and UK) are NOT on China's unilateral 30-day visa-free list — they only get 240-hour visa-free transit and the Hainan route; a US + direct-30 answer must be result=not-co (from run_c6fc2206-e12-infra-qa)

## Open issues
_(none yet)_

## Lessons
- 2026-11-29 · checks/verify-live.mjs must scope every [data-tool-output] locator to its tool root (toolRoot.locator('[data-tool-output]')), never page-wide: the home page now embeds both tools, so a page-wide locator resolves to 2 ele — why: QA run_ad10e7f1-ecc-infra-qa reproduced the exit-1 crash in chromium and webkit; any new embedded tool breaks a page-wide locator again. (from run_ad10e7f1-ecc-infra-qa)
- 2026-11-29 · The platform's real-use script looks for tool surfaces by [data-capability="<tool-name>"] on the home page / — every tool the done criteria name must have its surface block on /, not only behind its nav route (trip-plann (from run_c6fc2206-e12-infra-qa)
- 2026-11-29 · check_design 的「components」验收项读的是文档正文（prose）里的英文控件规范，不是 design_system.components 字段——正文里必须有一节列出 primary button、secondary button、not-ready (disabled) state、upload area、input、select (dropdown)、slider 及各自状态（hover/pressed/foc — why: 本站试了 9 种字段名/键名组合全部失败，最后在 prose 第 5 节写英文控件规范一次通过（2026-11 轮次 3）。 (from run_a0359574-1a2-design)
