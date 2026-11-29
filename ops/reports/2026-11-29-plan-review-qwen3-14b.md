<!-- local review | model=qwen3:14b | prompt_tokens=7916 | output_tokens=1575 | seconds=154 | status=provisional -->

## Verdict  
The plan has structural risks in historiography, neutrality, source policy, and curriculum alignment. It lacks clarity on low-end device compatibility and legal compliance. The roadmap is overly ambitious for one person + agents.  

---

## Findings  

| Severity | Section       | Problem                                                                 | Fix                                                                                     |
|----------|---------------|-------------------------------------------------------------------------|-----------------------------------------------------------------------------------------|
| Critical | 3. Periodization | Missing regions (Caribbean, Pacific) and themes (Afro-Colombian history, women). | Add explicit coverage of Caribbean/Pacific in era 2; create dedicated threads for Afro-Colombian and women's history. |
| Major  | 4.3 Neutrality system | Five bias-panel personas may not cover all perspectives (e.g., LGBTQ+ communities, youth). | Expand panel to include LGBTQ+ representatives and youth advocates.                      |
| Major  | 4.2 Source policy | T3 press sources (e.g., *Credencial Historia*) may lack specificity. | Define exact criteria for T3 press inclusion (e.g., only peer-reviewed educational outlets). |
| Major  | 6. Verification design | Cross-vendor review may fail if both models share training data. | Add third-party model (e.g., Qwen) to the review chain.                                   |
| Minor  | 7. Stack and privacy | Supabase free plan limits may hinder classroom scalability. | Plan for self-hosting or alternative free-tier databases with higher capacity.           |
| Minor  | 9. Roadmap | 10h/week + agents may not complete all eras in proposed timeline. | Cut non-core eras (e.g., Era 10) or delay to Phase 6.                                    |

---

## Factual corrections  
**UNVERIFIED (no web):**  
- **Ley 1874 de 2017**: Cannot confirm if it explicitly mandates "historia de Colombia" as a subject.  
- **Ley 1581 de 2012**: Cannot verify if it explicitly restricts minors' data processing in the described way.  
- **MEN Estándares**: Cannot confirm alignment with "Derechos Básicos de Aprendizaje" for grades 6–11.  

---

## Top 5 changes to make now  
1. **Add Caribbean/Pacific regions** to era 2 and create Afro-Colombian/women threads.  
2. **Expand bias-panel personas** to include LGBTQ+ and youth representatives.  
3. **Define T3 press criteria** explicitly (e.g., only peer-reviewed educational outlets).  
4. **Add Qwen to verification chain** to mitigate cross-vendor blind-spot risks.  
5. **Delay Era 10** or cut it to fit the 10h/week + agents timeline.