let toastTimeout = null;
function showToast(message, isError = false) {
const toast = document.getElementById('toast');
const toastIcon = document.getElementById('toastIcon');
const toastMessage = document.getElementById('toastMessage');

toastMessage.textContent = message;
if (isError) {
toastIcon.textContent = '!';
toastIcon.className = 'text-rose-400 font-bold';
} else {
toastIcon.textContent = '\u2713';
toastIcon.className = 'text-emerald-400 font-bold';
}

toast.classList.remove('hidden');
requestAnimationFrame(() => {
toast.classList.remove('translate-y-2', 'opacity-0');
});

if (toastTimeout) clearTimeout(toastTimeout);
toastTimeout = setTimeout(() => {
toast.classList.add('translate-y-2', 'opacity-0');
setTimeout(() => toast.classList.add('hidden'), 300);
}, 2800);
}

function copyTextToClipboard(text) {
const helper = document.createElement('textarea');
helper.value = text;
helper.setAttribute('readonly', '');
helper.style.position = 'fixed';
helper.style.top = '-9999px';
document.body.appendChild(helper);
helper.select();
let success = false;
try {
success = document.execCommand('copy');
} catch (err) {
success = false;
}
document.body.removeChild(helper);
return success;
}

// =========================================================================
// 6. DOM REFERENCES & DYNAMIC TEMPLATE FIELD ADAPTER
// =========================================================================
document.title = window.AppConfig.APP_NAME;
const headerAppTitleEl = document.getElementById('headerAppTitle');
if (headerAppTitleEl) headerAppTitleEl.textContent = window.AppConfig.APP_NAME;

const inputGrid = document.getElementById('inputGrid');
const jobDescriptionCard = document.getElementById('jobDescriptionCard');
const jobDescriptionSkippedCard = document.getElementById('jobDescriptionSkippedCard');
const customVariablesPanel = document.getElementById('customVariablesPanel');
const customVariablesFields = document.getElementById('customVariablesFields');
const customTemplateBadge = document.getElementById('customTemplateBadge');
const printRoot = document.getElementById('print-root');

const jobDescriptionInput = document.getElementById('jobDescriptionInput');
const resumeMarkdownInput = document.getElementById('resumeMarkdownInput');
const renderedPromptSection = document.getElementById('renderedPromptSection');
const renderedPromptOutput = document.getElementById('renderedPromptOutput');
const redactionVaultBadges = document.getElementById('redactionVaultBadges');
const reconstructSection = document.getElementById('reconstructSection');
const llmJsonInput = document.getElementById('llmJsonInput');
const finalOutputTabsCard = document.getElementById('finalOutputTabsCard');
const printableResumeArea = document.getElementById('printableResumeArea');
const rawMarkdownOutput = document.getElementById('rawMarkdownOutput');
const fontSizeSelect = document.getElementById('fontSizeSelect');

function extractTemplateVariables(templateStr) {
const reserved = new Set(['job_description', 'resume_inventory', 'input']);
const customVars = [];
const seenCustom = new Set();
let hasJobDescription = false;
let hasResumeInventory = false;
let hasInput = false;

const tokenRegex = new RegExp('\\{\\{\\s*([a-zA-Z0-9_]+)\\s*\\}\\}', 'g');
let match;
while ((match = tokenRegex.exec(templateStr)) !== null) {
const varName = match[1];
if (varName === 'job_description') {
hasJobDescription = true;
} else if (varName === 'resume_inventory') {
hasResumeInventory = true;
} else if (varName === 'input') {
hasInput = true;
} else if (!reserved.has(varName) && !seenCustom.has(varName)) {
seenCustom.add(varName);
customVars.push(varName);
}
}

return {
hasJobDescription,
hasResumeInventory,
hasInput,
customVars,
};
}

function adaptFormToActiveTemplate() {
const info = extractTemplateVariables(window.AppConfig.activePromptTemplate);
const needsJobDescription = info.hasJobDescription || info.hasInput;

if (needsJobDescription) {
jobDescriptionCard.classList.remove('hidden');
jobDescriptionSkippedCard.classList.add('hidden');
} else {
jobDescriptionCard.classList.add('hidden');
jobDescriptionSkippedCard.classList.remove('hidden');
}
inputGrid.className = 'grid grid-cols-1 lg:grid-cols-2 gap-6';

if (info.customVars.length > 0) {
customVariablesPanel.classList.remove('hidden');
customVariablesFields.innerHTML = '';

info.customVars.forEach((varName) => {
if (!(varName in window.AppConfig.customVariableValues)) {
window.AppConfig.customVariableValues[varName] = '';
}

const wrapper = document.createElement('div');
wrapper.className = 'flex flex-col';

const label = document.createElement('label');
label.setAttribute('for', `customVar_${varName}`);
label.className = 'text-xs font-semibold font-mono text-slate-700 dark:text-slate-300 mb-1.5';
label.textContent = `{{${varName}}}`;

const input = document.createElement('input');
input.id = `customVar_${varName}`;
input.type = 'text';
input.value = window.AppConfig.customVariableValues[varName];
input.placeholder = `Value for {{${varName}}}...`;
input.className =
'rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950/70 px-3 py-2 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-950 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition';
input.addEventListener('input', (e) => {
window.AppConfig.customVariableValues[varName] = e.target.value;
});

wrapper.appendChild(label);
wrapper.appendChild(input);
customVariablesFields.appendChild(wrapper);
});
} else {
customVariablesPanel.classList.add('hidden');
customVariablesFields.innerHTML = '';
}

if (window.AppConfig.activePromptTemplate.trim() !== window.AppConfig.DEFAULT_PROMPT_TEMPLATE.trim()) {
customTemplateBadge.classList.remove('hidden');
} else {
customTemplateBadge.classList.add('hidden');
}
}

function renderVaultBadges() {
redactionVaultBadges.innerHTML = '';
const pills = [];

if (window.localVault.header.name) {
pills.push({ label: 'Name', value: window.localVault.header.name, color: 'indigo' });
}
if (window.localVault.header.contactHtml) {
pills.push({ label: 'Contact Block', value: 'Stripped & Saved', color: 'indigo' });
}

const totalDates =
window.localVault.dates.experience.filter(Boolean).length +
window.localVault.dates.projects.filter(Boolean).length +
window.localVault.dates.education.filter(Boolean).length;
if (totalDates > 0) {
pills.push({ label: 'Dates Omitted', value: `${totalDates} ranges`, color: 'amber' });
}

const totalLinks = window.localVault.projectLinks.filter(Boolean).length;
if (totalLinks > 0) {
pills.push({ label: 'Project URLs', value: `${totalLinks} links`, color: 'amber' });
}

Object.entries(window.localVault.tokenToCompany).forEach(([tok, orig]) => {
pills.push({ label: tok, value: orig, color: 'emerald' });
});

Object.entries(window.localVault.tokenToUniversity).forEach(([tok, orig]) => {
pills.push({ label: tok, value: orig, color: 'emerald' });
});

Object.entries(window.localVault.tokenToLocation).forEach(([tok, orig]) => {
pills.push({ label: tok, value: orig, color: 'slate' });
});

if (pills.length === 0) {
redactionVaultBadges.innerHTML =
'<span class="text-xs text-slate-400">No sensitive entities detected.</span>';
return;
}

pills.forEach((item) => {
const span = document.createElement('span');
span.className =
'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300';
span.innerHTML = `<strong class="text-indigo-600 dark:text-indigo-400">${escapeHtml(item.label)}:</strong> <span>${escapeHtml(item.value)}</span>`;
redactionVaultBadges.appendChild(span);
});
}

// =========================================================================
// 7. EVENT LISTENERS
// =========================================================================
// Dark Mode Toggle
document.getElementById('themeToggleBtn').addEventListener('click', () => {
const isDark = document.documentElement.classList.toggle('dark');
try {
localStorage.setItem('resume_redactor_theme', isDark ? 'dark' : 'light');
} catch (e) {}
});

// Output Tabs Switching
const tabPreviewBtn = document.getElementById('tabPreviewBtn');
const tabRawMdBtn = document.getElementById('tabRawMdBtn');
const panelPreview = document.getElementById('panelPreview');
const panelRawMd = document.getElementById('panelRawMd');

function activateOutputTab(tabName) {
if (tabName === 'preview') {
panelPreview.classList.remove('hidden');
panelRawMd.classList.add('hidden');
tabPreviewBtn.setAttribute('aria-selected', 'true');
tabRawMdBtn.setAttribute('aria-selected', 'false');
tabPreviewBtn.className =
'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs transition cursor-pointer';
tabRawMdBtn.className =
'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer';
} else {
panelPreview.classList.add('hidden');
panelRawMd.classList.remove('hidden');
tabPreviewBtn.setAttribute('aria-selected', 'false');
tabRawMdBtn.setAttribute('aria-selected', 'true');
tabRawMdBtn.className =
'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs transition cursor-pointer';
tabPreviewBtn.className =
'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer';
}
}

tabPreviewBtn.addEventListener('click', () => activateOutputTab('preview'));
tabRawMdBtn.addEventListener('click', () => activateOutputTab('raw'));

// Font Size Selector (10pt - 11pt)
fontSizeSelect.addEventListener('change', () => {
const size = fontSizeSelect.value;
printableResumeArea.style.setProperty('--resume-font-size', size);
printableResumeArea.style.fontSize = size;
printRoot.style.setProperty('--resume-font-size', size);
printRoot.style.fontSize = size;
});

// Print / Download PDF (syncs dedicated #print-root cleanly to prevent blank pages)
document.getElementById('printPdfBtn').addEventListener('click', () => {
activateOutputTab('preview');
const selectedSize = fontSizeSelect.value;
printableResumeArea.style.setProperty('--resume-font-size', selectedSize);
printableResumeArea.style.fontSize = selectedSize;

printRoot.innerHTML = printableResumeArea.innerHTML;
printRoot.style.setProperty('--resume-font-size', selectedSize);
printRoot.style.fontSize = selectedSize;

window.print();
});

// Prompt Template Modal Controls
const openPromptTemplateBtn = document.getElementById('openPromptTemplateBtn');
const promptTemplateModal = document.getElementById('promptTemplateModal');
const closePromptTemplateBtn = document.getElementById('closePromptTemplateBtn');
const cancelPromptTemplateBtn = document.getElementById('cancelPromptTemplateBtn');
const resetPromptTemplateBtn = document.getElementById('resetPromptTemplateBtn');
const savePromptTemplateBtn = document.getElementById('savePromptTemplateBtn');
const promptTemplateEditorInput = document.getElementById('promptTemplateEditorInput');

function openPromptModal() {
promptTemplateEditorInput.value = window.AppConfig.activePromptTemplate;
promptTemplateModal.classList.remove('hidden');
promptTemplateEditorInput.focus();
}

function closePromptModal() {
promptTemplateModal.classList.add('hidden');
}

openPromptTemplateBtn.addEventListener('click', openPromptModal);
closePromptTemplateBtn.addEventListener('click', closePromptModal);
cancelPromptTemplateBtn.addEventListener('click', closePromptModal);

promptTemplateModal.addEventListener('click', (e) => {
if (e.target === promptTemplateModal) {
closePromptModal();
}
});

document.addEventListener('keydown', (e) => {
if (e.key === 'Escape' && !promptTemplateModal.classList.contains('hidden')) {
closePromptModal();
}
});

resetPromptTemplateBtn.addEventListener('click', () => {
promptTemplateEditorInput.value = window.AppConfig.DEFAULT_PROMPT_TEMPLATE;
showToast('Editor reset to default prompt template');
});

savePromptTemplateBtn.addEventListener('click', () => {
const nextTemplate = promptTemplateEditorInput.value;
if (!nextTemplate.trim()) {
showToast('Prompt template cannot be empty.', true);
promptTemplateEditorInput.focus();
return;
}
window.AppConfig.activePromptTemplate = nextTemplate;
adaptFormToActiveTemplate();
closePromptModal();
showToast('Prompt template saved and applied!');
});

document.querySelectorAll('.insert-token-btn').forEach((btn) => {
btn.addEventListener('click', () => {
const token = btn.getAttribute('data-insert-token') || '';
const start = promptTemplateEditorInput.selectionStart || 0;
const end = promptTemplateEditorInput.selectionEnd || 0;
const current = promptTemplateEditorInput.value;
promptTemplateEditorInput.value =
current.slice(0, start) + token + current.slice(end);
promptTemplateEditorInput.focus();
const newPos = start + token.length;
promptTemplateEditorInput.setSelectionRange(newPos, newPos);
});
});

// Load Sample Data (Saiba Momoi - Millennium Science School, Kivotos)
document.getElementById('loadSampleBtn').addEventListener('click', () => {
jobDescriptionInput.value = window.SAMPLE_JOB_DESCRIPTION;
resumeMarkdownInput.value = window.SAMPLE_RESUME_MARKDOWN;
showToast('Loaded sample data (Saiba Momoi)');
});

// Clear All
document.getElementById('clearAllBtn').addEventListener('click', () => {
jobDescriptionInput.value = '';
resumeMarkdownInput.value = '';
renderedPromptOutput.value = '';
llmJsonInput.value = '';
rawMarkdownOutput.value = '';
printableResumeArea.innerHTML = '';
printRoot.innerHTML = '';
renderedPromptSection.classList.add('hidden');
reconstructSection.classList.add('hidden');
finalOutputTabsCard.classList.add('hidden');
showToast('All inputs and outputs cleared');
});

// Step 1 -> Step 2: Redact & Render Prompt
document.getElementById('generatePromptBtn').addEventListener('click', () => {
const mdText = resumeMarkdownInput.value.trim();
const jdText = jobDescriptionInput.value.trim();

if (!mdText) {
showToast('Please paste your Resume Inventory in Markdown first.', true);
resumeMarkdownInput.focus();
return;
}

const parsedResume = parseResumeMarkdown(mdText);
const redactedPayload = redactResumeObject(parsedResume);

const safeJdText = jdText || '(No job description provided)';
const serializedResumeJson = JSON.stringify(redactedPayload, null, 2);
const combinedInputJson = JSON.stringify(
{
job_description: safeJdText,
resume_inventory: redactedPayload,
},
null,
2
);

let renderedPrompt = window.AppConfig.activePromptTemplate
.replace(new RegExp('\\{\\{\\s*job_description\\s*\\}\\}', 'g'), () => safeJdText)
.replace(new RegExp('\\{\\{\\s*resume_inventory\\s*\\}\\}', 'g'), () => serializedResumeJson)
.replace(new RegExp('\\{\\{\\s*input\\s*\\}\\}', 'g'), () => combinedInputJson);

Object.keys(window.AppConfig.customVariableValues).forEach((varName) => {
const val = window.AppConfig.customVariableValues[varName] || '';
const escapedVarName = escapeRegex(varName);
const pattern = new RegExp('\\{\\{\\s*' + escapedVarName + '\\s*\\}\\}', 'g');
renderedPrompt = renderedPrompt.replace(pattern, () => val);
});

renderedPrompt += buildJsonOutputSchemaExample();

renderedPromptOutput.value = renderedPrompt;
renderVaultBadges();

renderedPromptSection.classList.remove('hidden');
renderedPromptSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
showToast('Prompt rendered with PII, dates, links & entities redacted!');
});

// Copy Rendered Prompt & Reveal Step 3
document.getElementById('copyPromptBtn').addEventListener('click', () => {
const promptText = renderedPromptOutput.value;
if (!promptText.trim()) return;

copyTextToClipboard(promptText);
reconstructSection.classList.remove('hidden');
reconstructSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
showToast('Rendered prompt copied! Step 3 unlocked below.');
});

// Step 3: Unredact JSON & Render Final Resume
document.getElementById('reconstructBtn').addEventListener('click', () => {
let rawJson = llmJsonInput.value.trim();
if (!rawJson) {
showToast('Please paste the JSON response from your LLM.', true);
llmJsonInput.focus();
return;
}

// Strip optional ```json ... ``` fences
rawJson = rawJson
.replace(/^```(?:json)?\s*/i, '')
.replace(/\s*```$/i, '')
.trim();

let parsedJson;
try {
parsedJson = JSON.parse(rawJson);
} catch (err) {
showToast('Invalid JSON format: ' + err.message, true);
return;
}

const fullyRestoredResume = restoreResumeObject(parsedJson);
const finalMarkdown = serializeResumeToMarkdown(fullyRestoredResume);
rawMarkdownOutput.value = finalMarkdown;

const renderedHtml = renderMarkdownToHtml(finalMarkdown);
printableResumeArea.innerHTML = renderedHtml;
printRoot.innerHTML = renderedHtml;

const currentFontSize = fontSizeSelect.value;
printableResumeArea.style.setProperty('--resume-font-size', currentFontSize);
printableResumeArea.style.fontSize = currentFontSize;
printRoot.style.setProperty('--resume-font-size', currentFontSize);
printRoot.style.fontSize = currentFontSize;

finalOutputTabsCard.classList.remove('hidden');
activateOutputTab('preview');
finalOutputTabsCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
showToast('Resume reconstructed with all original details restored!');
});

// Copy Raw Markdown Output
document.getElementById('copyRawMdBtn').addEventListener('click', () => {
const md = rawMarkdownOutput.value;
if (!md.trim()) return;
copyTextToClipboard(md);
showToast('Final Markdown copied to clipboard!');
});

// Initialize dynamic form adaptation for default template
adaptFormToActiveTemplate();
