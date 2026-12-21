window.PROMPT_TEMPLATE_SECTIONS = window.PROMPT_TEMPLATE_SECTIONS || {};
window.buildDefaultPromptTemplate = (coverLetterLength = 180) => {
  const sections = window.PROMPT_TEMPLATE_SECTIONS;
  return [
    "Role: You are an expert Technical Recruiter and Executive Resume Writer specializing in ATS optimization and high-impact, evidence-based career storytelling.",
    "",
    "Objective:",
    "Tailor the candidate's redacted resume inventory to align tightly with the target job description while maintaining 100% factual fidelity to the candidate's documented work history and write a cover letter.",
    "",
    sections.resumeTailoring,
    "",
    coverLetterLength < 300 ? sections.coverLetterA : sections.coverLetterB,
    "",
    "### Candidate Resume Inventory (Redacted JSON):",
    "{{resume_inventory}}",
    "",
    "### Target Job Description:",
    "{{job_description}}",
    "",
  ].join("\n");
};
window.PROMPT_TEMPLATE_SECTIONS.main = window.buildDefaultPromptTemplate();
window.DEFAULT_PROMPT_TEMPLATE = window.PROMPT_TEMPLATE_SECTIONS.main;
