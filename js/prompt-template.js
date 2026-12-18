const APP_NAME = 'vibeResume LITE';

const DEFAULT_PROMPT_TEMPLATE = [
'Role: You are an expert Technical Recruiter and Executive Resume Writer specializing in ATS optimization and high-impact, evidence-based career storytelling.',
'',
'Objective:',
'Tailor the candidate\'s redacted resume inventory to align tightly with the target job description while maintaining 100% factual fidelity to the candidate\'s documented work history.',
'',
'### Target Job Description:',
'{{job_description}}',
'',
'### Candidate Resume Inventory (Redacted JSON):',
'{{resume_inventory}}',
'',
'### Tailoring & Grounding Rules:',
'1. **Strict Empirical Grounding (Zero Hallucination):**',
'   - Do NOT invent metrics, percentages, user counts, dates, links, tools, frameworks, certifications, or job titles that are not explicitly present in the candidate\'s resume inventory.',
'   - Only reframe, prioritize, and tighten existing accomplishments to mirror the terminology and priorities of the target job description.',
'2. **Targeted Summary:**',
'   - Craft a concise, 2-3 sentence professional summary connecting the candidate\'s core strengths, domain experience, and technical stack directly to the key requirements in the job description.',
'3. **Experience & Projects Prioritization:**',
'   - Retain the exact order of roles and projects.',
'   - Select and refine the highest-signal bullet points for each role/project using strong action verbs and existing quantifiable outcomes.',
'   - Remove or condense low-relevance bullets so every line earns its space on a concise, high-impact resume.',
'   - Keep each bullet points at 15 to 20 words.',
'4. **Redaction Token Preservation (CRITICAL):**',
'   - Keep all placeholder tokens (such as `[REDACTED_COMPANY_1]`, `[REDACTED_UNIVERSITY_1]`, and `[REDACTED_LOCATION_1]`) completely intact and unmodified in their exact fields.',
'   - Do NOT add dates, contact fields, or project URLs to the output JSON.',
'5. **Output Format:**',
'   - Return ONLY valid, parseable JSON adhering strictly to the schema appended at the end of this prompt (no conversational preamble or postscript).'
].join('\n');

let activePromptTemplate = DEFAULT_PROMPT_TEMPLATE;
const customVariableValues = {};

// =========================================================================
// 2. SAMPLE DATA (SAIBA MOMOI - MILLENNIUM SCIENCE SCHOOL, KIVOTOS)
// =========================================================================

window.AppConfig = {
  APP_NAME,
  get activePromptTemplate() { return activePromptTemplate; },
  set activePromptTemplate(value) { activePromptTemplate = value; },
  DEFAULT_PROMPT_TEMPLATE,
  customVariableValues,
};
