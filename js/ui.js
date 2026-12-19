function createUiElement(tag, className, text) {
const element = document.createElement(tag);
if (className) element.className = className;
if (text !== undefined) element.textContent = text;
return element;
}

function createInputCard(title, token, description, id, rows, placeholder, extraClass = '') {
const card = createUiElement(
  'div',
  `bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 flex flex-col transition-colors ${extraClass}`
);
const top = createUiElement('div', 'flex items-center justify-between mb-2');
const label = createUiElement('label', 'text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2', title);
label.htmlFor = id;
const dot = createUiElement('span', 'w-2 h-2 rounded-full bg-sky-500');
label.prepend(dot);
top.append(label, createUiElement('span', 'text-xs text-slate-400 dark:text-slate-500 font-mono', token));
const hint = createUiElement('p', 'text-xs text-slate-500 dark:text-slate-400 mb-3', description);
const input = createUiElement('textarea', `w-full flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950/70 p-3.5 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-950 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition resize-y ${extraClass}`);
input.id = id;
input.rows = rows;
input.placeholder = placeholder;
card.append(top, hint, input);
return card;
}

function createSkippedJobDescriptionCard() {
const card = createUiElement('div', 'hidden bg-slate-100/80 dark:bg-slate-900/60 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-5 sm:p-6 flex flex-col justify-center transition-colors');
card.id = 'jobDescriptionSkippedCard';
card.append(
  createUiElement('p', 'text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1', 'Job Description Input Hidden by Template'),
  createUiElement('p', 'text-xs text-slate-500 dark:text-slate-400', 'Your active prompt template does not use {{job_description}} or {{input}}. Open Prompt Template if you want to include it.')
);
return card;
}

function buildInputWorkspace() {
const grid = document.getElementById('inputGrid');
const jobCard = createInputCard(
  'Target Job Description',
  '{{job_description}}',
  'Paste the target job posting requirements, responsibilities, and desired skills.',
  'jobDescriptionInput',
  16,
  'Paste the target job description here...'
);
jobCard.id = 'jobDescriptionCard';
const resumeCard = createInputCard(
  'Resume Inventory (Markdown)',
  '{{resume_inventory}}',
  'This inventory is saved in this browser until you clear it. Sensitive data is redacted locally before sending.',
  'resumeMarkdownInput',
  16,
  '# **Name**\n<p class="contact">Contact details</p>\n\nSummary\n\n## Experience\n### **Role** | **Company, Location** | *Dates*\n- Accomplishment'
);
grid.append(jobCard, createSkippedJobDescriptionCard(), resumeCard);
}

function createSidebarButton(id, label, style = '') {
const button = createUiElement('button', `w-full text-left px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer ${style}`, label);
button.type = 'button';
button.id = id;
return button;
}

function buildSettingsSidebar() {
const mount = document.getElementById('sidebarMount');
const wrap = createUiElement('div', 'relative');
const toggle = createUiElement('button', 'inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer', 'Options');
toggle.type = 'button';
toggle.setAttribute('aria-expanded', 'false');
toggle.setAttribute('aria-controls', 'optionsSidebar');
const panel = createUiElement('div', 'hidden absolute right-0 top-full mt-2 z-40 w-[min(22rem,calc(100vw-2rem))] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl p-4 space-y-4');
panel.id = 'optionsSidebar';
const actions = createUiElement('div', 'space-y-2');
const promptButton = createSidebarButton('openPromptTemplateBtn', 'Edit prompt template');
const modifiedBadge = createUiElement('span', 'hidden ml-2 px-1.5 py-0.5 text-[10px] font-semibold rounded bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300', 'Modified');
modifiedBadge.id = 'customTemplateBadge';
promptButton.append(modifiedBadge);
actions.append(promptButton, createSidebarButton('loadSampleBtn', 'Load sample data', 'text-sky-700 dark:text-sky-300'));
const theme = createSidebarButton('themeToggleBtn', 'Toggle dark mode');
actions.append(theme);

const modeWrap = createUiElement('div', 'space-y-2');
modeWrap.append(createUiElement('h2', 'text-xs font-semibold uppercase tracking-wide text-slate-500', 'Prompt workflow'));
const modeLabel = createUiElement('label', 'text-xs font-medium text-slate-700 dark:text-slate-300', 'Generation mode');
const mode = createUiElement('select', 'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm');
mode.id = 'generationModeSelect';
[['manual', 'Manual copy/paste'], ['auto', 'Automatic API']].forEach(([value, name]) => {
  const option = createUiElement('option', '', name);
  option.value = value;
  mode.append(option);
});
modeLabel.append(mode);
modeWrap.append(modeLabel);
const apiFields = createUiElement('div', 'hidden space-y-2');
apiFields.id = 'apiSettingsFields';
const endpointLabel = createUiElement('label', 'block text-xs font-medium text-slate-700 dark:text-slate-300', 'OpenAI-compatible endpoint URL');
const endpoint = createUiElement('input', 'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm');
endpoint.id = 'apiEndpointInput';
endpoint.type = 'url';
endpoint.autocomplete = 'url';
endpoint.placeholder = 'https://api.example.com/v1/chat/completions';
endpointLabel.append(endpoint);
const keyLabel = createUiElement('label', 'block text-xs font-medium text-slate-700 dark:text-slate-300', 'API key (used only in memory)');
const key = createUiElement('input', 'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm');
key.id = 'apiKeyInput';
key.type = 'password';
key.autocomplete = 'off';
key.placeholder = 'Enter key for this session';
keyLabel.append(key);
apiFields.append(endpointLabel, keyLabel, createUiElement('p', 'text-[11px] leading-relaxed text-amber-700 dark:text-amber-300', 'The key is never saved. The browser sends it directly to the endpoint you provide; use only a trusted HTTPS endpoint.'));
modeWrap.append(apiFields);

const lengthWrap = createUiElement('div', 'space-y-2');
const lengthLabel = createUiElement('label', 'flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300', 'Cover letter length');
const lengthValue = createUiElement('span', 'font-mono');
lengthValue.id = 'coverLetterLengthValue';
lengthLabel.append(lengthValue);
const length = createUiElement('input', 'w-full accent-sky-600');
length.id = 'coverLetterLengthInput';
length.type = 'range';
length.min = '100';
length.max = '300';
length.step = '10';
lengthWrap.append(lengthLabel, length, createUiElement('p', 'text-[11px] text-slate-500 dark:text-slate-400', 'Requested word count is inserted into the prompt template.'));

panel.append(actions, modeWrap, lengthWrap);
wrap.append(toggle, panel);
mount.append(wrap);

toggle.addEventListener('click', () => {
  const open = panel.classList.toggle('hidden') === false;
  toggle.setAttribute('aria-expanded', String(open));
});
document.addEventListener('click', (event) => {
  if (!wrap.contains(event.target)) {
    panel.classList.add('hidden');
    toggle.setAttribute('aria-expanded', 'false');
  }
});

mode.value = window.AppConfig.appSettings.mode;
endpoint.value = window.AppConfig.appSettings.endpoint;
length.value = String(window.AppConfig.appSettings.coverLetterLength);
lengthValue.textContent = `${length.value} words`;
apiFields.classList.toggle('hidden', mode.value !== 'auto');

mode.addEventListener('change', () => {
  window.AppConfig.appSettings.mode = mode.value;
  apiFields.classList.toggle('hidden', mode.value !== 'auto');
  document.getElementById('generatePromptBtn').querySelector('span').textContent =
    mode.value === 'auto' ? 'Generate Resume & Cover Letter' : 'Redact & Render Prompt';
  window.AppConfig.saveSettings();
});
document.getElementById('generatePromptBtn').querySelector('span').textContent =
  mode.value === 'auto' ? 'Generate Resume & Cover Letter' : 'Redact & Render Prompt';
endpoint.addEventListener('change', () => {
  window.AppConfig.appSettings.endpoint = endpoint.value.trim();
  window.AppConfig.saveSettings();
});
length.addEventListener('input', () => {
  window.AppConfig.appSettings.coverLetterLength = Number(length.value);
  lengthValue.textContent = `${length.value} words`;
  window.AppConfig.saveSettings();
});
}

buildInputWorkspace();
buildSettingsSidebar();
