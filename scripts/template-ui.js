function extractTemplateVariables(templateStr) {
const reserved = new Set(['job_description', 'resume_inventory', 'input', 'cover_letter_length', 'resume_tailoring_prompt', 'cover_letter_prompt']);
const customVars = [];
const seenCustom = new Set();
let hasJobDescription = false;
let hasResumeInventory = false;
let hasInput = false;
const tokenRegex = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;
let match;
while ((match = tokenRegex.exec(templateStr)) !== null) {
  const varName = match[1];
  if (varName === 'job_description') hasJobDescription = true;
  else if (varName === 'resume_inventory') hasResumeInventory = true;
  else if (varName === 'input') hasInput = true;
  else if (!reserved.has(varName) && !seenCustom.has(varName)) {
    seenCustom.add(varName);
    customVars.push(varName);
  }
}
return { hasJobDescription, hasResumeInventory, hasInput, customVars };
}

function getPromptModule(name) {
const sections = window.PROMPT_TEMPLATE_SECTIONS;
const coverLetterLength = window.AppConfig.appSettings.coverLetterLength;
const modules = {
  RESUME_TAILORING_PROMPT: sections.resumeTailoring,
  COVER_LETTER_PROMPT: coverLetterLength < 300 ? sections.coverLetterA : sections.coverLetterB,
};
return modules[name];
}

function expandPromptTemplateForEditor(templateStr) {
const sections = window.PROMPT_TEMPLATE_SECTIONS;
return templateStr
  .replace(/<<([A-Z0-9_]+)>>/g, (token, name) => getPromptModule(name) || token)
  .replace(/\{\{\s*resume_tailoring_prompt\s*\}\}/g, () => sections.resumeTailoring)
  .replace(/\{\{\s*cover_letter_prompt\s*\}\}/g, () => (
    window.AppConfig.appSettings.coverLetterLength < 300 ? sections.coverLetterA : sections.coverLetterB
  ));
}

function adaptFormToActiveTemplate() {
const info = extractTemplateVariables(window.AppConfig.activePromptTemplate);
const needsJobDescription = info.hasJobDescription || info.hasInput;
const jobCard = document.getElementById('jobDescriptionCard');
const skippedCard = document.getElementById('jobDescriptionSkippedCard');
jobCard.classList.toggle('hidden', !needsJobDescription);
skippedCard.classList.toggle('hidden', needsJobDescription);

const panel = document.getElementById('customVariablesPanel');
const fields = document.getElementById('customVariablesFields');
fields.replaceChildren();
panel.classList.toggle('hidden', info.customVars.length === 0);
info.customVars.forEach((varName) => {
  if (!(varName in window.AppConfig.customVariableValues)) window.AppConfig.customVariableValues[varName] = '';
  const wrapper = document.createElement('div');
  wrapper.className = 'flex flex-col';
  const label = document.createElement('label');
  label.htmlFor = `customVar_${varName}`;
  label.className = 'text-xs font-semibold font-mono text-slate-700 dark:text-slate-300 mb-1.5';
  label.textContent = `{{${varName}}}`;
  const input = document.createElement('input');
  input.id = `customVar_${varName}`;
  input.type = 'text';
  input.value = window.AppConfig.customVariableValues[varName];
  input.placeholder = `Value for {{${varName}}}...`;
  input.className = 'rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950/70 px-3 py-2 text-xs sm:text-sm text-slate-800 dark:text-slate-100 outline-none transition';
  input.addEventListener('input', (event) => {
    window.AppConfig.customVariableValues[varName] = event.target.value;
  });
  wrapper.append(label, input);
  fields.append(wrapper);
});
document.getElementById('customTemplateBadge').classList.toggle(
  'hidden',
  window.AppConfig.activePromptTemplate.trim() === window.AppConfig.DEFAULT_PROMPT_TEMPLATE.trim()
);
}

function bindPromptTemplateEditor() {
const openButton = document.getElementById('openPromptTemplateBtn');
const modal = document.getElementById('promptTemplateModal');
const editor = document.getElementById('promptTemplateEditorInput');
const close = () => modal.classList.add('hidden');

openButton.addEventListener('click', () => {
  editor.value = expandPromptTemplateForEditor(window.AppConfig.activePromptTemplate);
  modal.classList.remove('hidden');
  editor.focus();
});
document.getElementById('closePromptTemplateBtn').addEventListener('click', close);
document.getElementById('cancelPromptTemplateBtn').addEventListener('click', close);
modal.addEventListener('click', (event) => {
  if (event.target === modal) close();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !modal.classList.contains('hidden')) close();
});
document.getElementById('resetPromptTemplateBtn').addEventListener('click', () => {
  editor.value = expandPromptTemplateForEditor(window.AppConfig.DEFAULT_PROMPT_TEMPLATE);
  showToast('Editor reset to default prompt template');
});
document.getElementById('savePromptTemplateBtn').addEventListener('click', () => {
  if (!editor.value.trim()) {
    showToast('Prompt template cannot be empty.', true);
    editor.focus();
    return;
  }
  window.AppConfig.activePromptTemplate = editor.value;
  adaptFormToActiveTemplate();
  close();
  showToast('Prompt template saved and applied!');
});
document.querySelectorAll('.insert-token-btn').forEach((button) => {
  button.addEventListener('click', () => {
    const token = button.dataset.insertToken || '';
    const start = editor.selectionStart || 0;
    const end = editor.selectionEnd || 0;
    editor.value = editor.value.slice(0, start) + token + editor.value.slice(end);
    editor.focus();
    editor.setSelectionRange(start + token.length, start + token.length);
  });
});
}

adaptFormToActiveTemplate();
bindPromptTemplateEditor();
