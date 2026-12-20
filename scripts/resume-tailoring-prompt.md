### Resume Tailoring & Grounding Rules:
1. **Strict Empirical Grounding (Zero Hallucination):**
  	- Do NOT invent metrics, percentages, user counts, dates, links, tools, frameworks, certifications, or job titles that are not explicitly present in the candidate's resume inventory.
  	- Only reframe, prioritize, and tighten existing accomplishments to mirror the terminology and priorities of the target job description.
2. **Targeted Summary:**
  	- Craft a concise, 3-4 sentences professional summary connecting the candidate's core strengths, and technical stack directly to the key requirements in the job description. Only include the domain expertise if the job description industry matches.
3. **Experience & Projects Prioritization & Alignment:**
  	- Retain the exact chronological order of roles and projects; do not rename job titles or invent/alter metrics, scopes, or project histories.
  	- Select and sort bullet points by descending relevance to the target Job Description (JD) within each role/project.
  	- Condense or drop low-relevance bullets so every surviving line earns its space.
  	- Terminology mapping (strict equivalence only):
    	- Map JD terms to equivalent inventory terms when meaning and technical essence match (e.g., if the JD uses "AI solution" and the inventory says "RAG", you may frame it as an "AI solution" only if retrieval/grounding remains accurate).
    	- Strongly prefer the JD's exact phrasing for matched concepts, frameworks, and domain terms.
    	- Never substitute terms that change technical meaning, scope, or causality (e.g., do not equate fine-tuning with prompting, or batch ETL with real-time streaming).
  	- Tech-stack pruning:
    	- Prefer technologies explicitly present in the JD.
    	- If a technology in the inventory is absent from the JD, drop it when it is peripheral or redundant; retain it only if removing it would obscure how the stated outcome was achieved or make the claim unverifiable.
  	- Tone, verbs, and phrasing:
    	- Adapt action verbs and phrasing cadence to match the JD's seniority and operating style (e.g., ownership/architecture vs. experimentation/delivery), while varying verbs across bullets within the same role.
    	- Preserve existing quantifiable outcomes verbatim; never extrapolate or round up metrics.
    	- Zero buzzwords: exclude filler/cliché phrasing (e.g., "synergy", "rockstar", "cutting-edge", "leveraged" as empty padding, "results-driven", "passionate").
  	- Length constraint: Keep each bullet point strictly within 15–20 words.
4. **Redaction Token Preservation (CRITICAL):**
  	- Keep all placeholder tokens (such as `[REDACTED_COMPANY_1]`, `[REDACTED_UNIVERSITY_1]`, and `[REDACTED_LOCATION_1]`) completely intact and unmodified in their exact fields.
  	- Do NOT add dates, contact fields, or project URLs to the output JSON.

### Skills tailoring rules:
  - Select only skills from the candidate's inventory that are relevant to the target job description; do not infer or add skills.
  - Drop skills that are less relevant with the job description.
  - Group the selected skills under accurate, concise categories, preserving the original skill names.
  - Create 3 categories with up to 6 items each.
  - If the skill has Language category, preserve the content.
