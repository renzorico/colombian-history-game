# Independent review: MASTERPLAN.md

You are an independent reviewer from a different AI vendor than the author (the plan was drafted by Claude). You have no stake in the plan. Your job is to find structural mistakes before any content or code exists.

Read `MASTERPLAN.md` and `AGENTS.md` in the current directory. Use web search to check factual claims about Colombian law, curriculum and institutions.

Review these areas. For each, list concrete problems, ranked by severity (critical / major / minor), each with a fix.

1. **Historiography.** Is the periodization (§3) defensible? Missing regions, peoples or themes (Caribbean, Pacific, Amazonía, Orinoquía, San Andrés, Afro-Colombian history, women)? Is any framing implicitly biased?
2. **Neutrality system (§4.3).** Can it be gamed or still produce one-sided content? Are the five bias-panel personas the right ones? Is the 10-year rule sound?
3. **Source policy (§4.2).** Are the tiers and institutions right? Any institution mis-characterized? Gaps?
4. **Verification design (§6).** Is cross-vendor blind review actually independent? Failure modes where both models agree on an error? Is the claim schema enough?
5. **Curriculum and law (§5, §7).** Verify Ley 1874 de 2017, MEN guidelines, DBA, Estándares, Ley 1581 de 2012 on minors. Correct anything wrong.
6. **Stack and privacy (§7).** Fit for low-end school devices and minors' data? Simpler alternatives?
7. **Scope and roadmap (§9).** Realistic for one person + agents at ~10 h/week? What to cut?
8. **Anything else** that would stop this being used as a school reference.

Output format (markdown):

- `## Verdict` (3 sentences max)
- `## Findings` table: severity | section | problem | fix
- `## Factual corrections` with sources (URLs)
- `## Top 5 changes to make now`

Be direct. Do not praise. Do not rewrite the plan.
