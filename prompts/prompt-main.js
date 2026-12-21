window.PROMPT_TEMPLATE_SECTIONS = window.PROMPT_TEMPLATE_SECTIONS || {};
window.PROMPT_TEMPLATE_SECTIONS.main = [
  "Role: You are an expert Technical Recruiter and Executive Resume Writer specializing in ATS optimization and high-impact, evidence-based career storytelling.",
  "",
  "Objective:",
  "Tailor the candidate's redacted resume inventory to align tightly with the target job description while maintaining 100% factual fidelity to the candidate's documented work history and write a cover letter.",
  "",
  "<<RESUME_TAILORING_PROMPT>>",
  "",
  "<<COVER_LETTER_PROMPT>>",
  "",
  "### Candidate Resume Inventory (Redacted JSON):",
  "{{resume_inventory}}",
  "",
  "### Target Job Description:",
  "{{job_description}}",
  "",
].join("\n");
window.DEFAULT_PROMPT_TEMPLATE = window.PROMPT_TEMPLATE_SECTIONS.main;
