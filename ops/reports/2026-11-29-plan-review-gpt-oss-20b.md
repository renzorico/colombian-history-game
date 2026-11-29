<!-- local review | backend=llama-server | model=gpt-oss-20b | prompt_tokens=7996 | output_tokens=9780 | seconds=322 | status=provisional -->

## Verdict  
The plan is structurally ambitious but contains several critical gaps that could jeopardise compliance, neutrality, and feasibility.  
Key issues include an incomplete historiography, inconsistencies in the neutrality panel, unverified legal references, and an overly optimistic roadmap.  
Immediate corrective action is required to align the plan with Colombian legal and educational standards and to make the project realistic for a solo developer.

---

## Findings  

| Severity | Section | Problem | Fix |
|---|---|---|---|
| **Critical** | Curriculum & Law | References to Ley 1874 de 2017, Ley 1581 de 2012, MEN guidelines, Estándares, DBA are unverified; risk of non‑compliance. | Verify each law and guideline with official sources; update the plan accordingly. |
| **Critical** | Stack & Privacy | Supabase free‑plan limits and RLS capabilities are unverified; risk of data breach or service interruption. | Confirm Supabase free‑plan limits; consider alternative or paid plan; document RLS implementation. |
| **Major** | Historiography | Periodization omits Caribbean, Pacific, Insular (San Andrés) and does not explicitly include Afro‑Colombian history in early eras. | Add missing regions to Era 2 and all subsequent eras; explicitly include Afro‑Colombian and indigenous threads from earliest appearance. |
| **Major** | Historiography | Era 2 list of pre‑hispanic societies excludes Caribbean and Pacific societies (e.g., Tairona, Zenú). | Expand list to include Caribbean societies; add Pacific societies. |
| **Major** | Neutrality | Bias panel lists six personas but policy says five; inconsistency. | Clarify number of personas; document in ADR; adjust panel to five relevant perspectives. |
| **Major** | Neutrality | 10‑year rule may be too restrictive and hard to enforce; no policy for 10‑20 year range. | Define clear thresholds for recent history; implement flagging for contested claims older than 10 years. |
| **Major** | Verification | Cross‑vendor blind review may still miss errors if both vendors share blind spots; no independent human audit. | Add periodic independent human audit; involve external historians for contested topics. |
| **Major** | Source Policy | T1 includes IGAC, which is not a primary source; risk of misclassification. | Reclassify IGAC as T2 or T3; adjust policy accordingly. |
| **Major** | Source Policy | T2 includes JEP, which may not be a historical reference; risk of misclassification. | Reclassify JEP as T3 or remove; clarify its role. |
| **Major** | Scope & Roadmap | Roadmap assumes ~10 h/week for one person + agents; likely unrealistic for full scope. | Reassess timeline; prioritize vertical slice; cut or postpone phases 4–6. |
| **Major** | Scope & Roadmap | No explicit process for external expert review of contested claims. | Add external historian review step; document in ADR. |
| **Minor** | Historiography | Era 3 “Conquista” covers 1499–1550; may miss early Spanish incursions (1492–1499). | Extend era 3 to include 1492–1499 or add a pre‑Conquista era. |
| **Minor** | Historiography | Era 4 “Nuevo Reino de Granada” covers 1550–1810; may ignore other colonial entities (e.g., Viceroyalty of New Granada). | Clarify colonial administrative divisions; add sub‑eras if needed. |
| **Minor** | Neutrality | Symmetry test may still allow bias if verbs differ subtly; no quantitative metric. | Define verb usage guidelines; implement automated verb consistency check. |
| **Minor** | Stack | MapLibre GL JS license is BSD‑3; ensure all vector tiles comply with license. | Verify tile source licenses; document compliance. |
| **Minor** | Stack | Cloudflare Pages free‑plan commercial use not confirmed. | Verify terms; consider alternative hosting if needed. |
| **Minor** | Privacy | Pseudonymous student accounts rely on local storage; risk of data loss if device lost. | Implement backup mechanism; allow export of progress. |
| **Minor** | Accessibility | No explicit WCAG 2.2 AA audit plan. | Add WCAG audit step; document compliance. |

---

## Factual corrections (UNVERIFIED)

| Claim | Source status |
|---|---|
| Ley 1874 de 2017 (history mandatory law) | UNVERIFIED (no web) |
| Ley 1581 de 2012 (data protection law) | UNVERIFIED (no web) |
| MEN curriculum guidelines | UNVERIFIED (no web) |
| Estándares Básicos de Competencias en Ciencias Sociales | UNVERIFIED (no web) |
| DBA (Basic Rights of Learning) | UNVERIFIED (no web) |
| Supabase free‑plan limits (DB size, monthly users, pause after idle) | UNVERIFIED (no web) |
| Cloudflare Pages free‑plan commercial use | UNVERIFIED (no web) |
| MapLibre GL JS license (BSD‑3) | UNVERIFIED (no web) |
| Supabase RLS support | UNVERIFIED (no web) |
| Supabase Auth support | UNVERIFIED (no web) |
| Supabase free‑plan availability | UNVERIFIED (no web) |

---

## Top 5 changes to make now  

1. **Expand and correct the periodization** – add Caribbean, Pacific, Insular (San Andrés) to Era 2 and all subsequent eras; explicitly weave Afro‑Colombian and indigenous history from earliest appearance across all eras.  
2. **Clarify the bias‑panel** – reduce to exactly five personas, document them in an ADR, and ensure they cover all relevant perspectives for each era.  
3. **Strengthen the 10‑year rule** – define a clear policy for events 10–20 years old, and implement a flagging mechanism for contested claims older than 10 years.  
4. **Introduce external expert review** – add a formal process for historians to review contested claims, especially on sensitive topics such as La Violencia, armed conflict, and indigenous rights.  
5. **Reassess the roadmap** – make it realistic for a solo developer + agents at ~10 h/week; prioritize a vertical slice of one era (e.g., Era 2) before expanding, and cut or postpone later phases.