const APP_NAME = 'vibeResume LITE';
const DEFAULT_PROMPT_TEMPLATE = window.DEFAULT_PROMPT_TEMPLATE;
const buildDefaultPromptTemplate = window.buildDefaultPromptTemplate;
const isDefaultPromptTemplate = (template) => [100, 300].some((length) => (
  template.trim() === buildDefaultPromptTemplate(length).trim()
));
const PROMPT_TEMPLATE_KEY = 'viberesume_prompt_template';
let activePromptTemplate = DEFAULT_PROMPT_TEMPLATE;
const customVariableValues = {};
const APP_SETTINGS_KEY = 'viberesume_settings';
const INVENTORY_KEY = 'viberesume_resume_inventory';
let appSettings = {
  mode: 'manual',
  serviceId: 'google',
  model: 'gemini-helium',
  customEndpoint: '',
  customConfig: '',
  coverLetterLength: 180,
};
try {
  const savedPromptTemplate = localStorage.getItem(PROMPT_TEMPLATE_KEY);
  const savedSettings = JSON.parse(localStorage.getItem(APP_SETTINGS_KEY) || '{}');
  const { endpoint: _legacyEndpoint, apiKeyHeader: _legacyApiKeyHeader, ...settings } = savedSettings;
  appSettings = { ...appSettings, ...settings, mode: savedSettings.mode === 'auto' ? 'auto' : 'manual' };
  appSettings.serviceId = typeof appSettings.serviceId === 'string' ? appSettings.serviceId : 'google';
  appSettings.model = typeof appSettings.model === 'string'
    ? appSettings.model
    : 'gemini-helium';
  if (appSettings.model === 'google-helium') appSettings.model = 'gemini-helium';
  appSettings.customEndpoint = typeof appSettings.customEndpoint === 'string' ? appSettings.customEndpoint : '';
  appSettings.customConfig = typeof appSettings.customConfig === 'string' ? appSettings.customConfig : '';
  appSettings.coverLetterLength = Math.min(300, Math.max(100, Number(appSettings.coverLetterLength) || 180));
  activePromptTemplate = savedPromptTemplate || buildDefaultPromptTemplate(appSettings.coverLetterLength);
} catch (error) {
  console.warn('Saved settings could not be loaded.', error);
}

window.AppConfig = {
  APP_NAME,
  get activePromptTemplate() {
    return isDefaultPromptTemplate(activePromptTemplate)
      ? buildDefaultPromptTemplate(appSettings.coverLetterLength)
      : activePromptTemplate;
  },
  set activePromptTemplate(value) {
    activePromptTemplate = value;
    try {
      localStorage.setItem(PROMPT_TEMPLATE_KEY, value);
    } catch (error) {
      console.warn('Prompt template could not be saved.', error);
    }
  },
  get DEFAULT_PROMPT_TEMPLATE() {
    return buildDefaultPromptTemplate(appSettings.coverLetterLength);
  },
  customVariableValues,
  APP_SETTINGS_KEY,
  INVENTORY_KEY,
  get appSettings() { return appSettings; },
  saveSettings() {
    try {
      localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(appSettings));
    } catch (error) {
      console.warn('Settings could not be saved.', error);
    }
  },
};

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
if (id === 'resumeMarkdownInput') {
  const collapseButton = createUiElement('button', 'text-xs font-medium text-sky-700 dark:text-sky-300 hover:underline cursor-pointer', 'Collapse');
  collapseButton.type = 'button';
  collapseButton.setAttribute('aria-expanded', 'true');
  collapseButton.setAttribute('aria-controls', id);
  collapseButton.addEventListener('click', () => {
    const expanded = collapseButton.getAttribute('aria-expanded') === 'true';
    collapseButton.setAttribute('aria-expanded', String(!expanded));
    collapseButton.textContent = expanded ? 'Expand' : 'Collapse';
    hint.classList.toggle('hidden', expanded);
    input.classList.toggle('hidden', expanded);
  });
  top.append(collapseButton);
}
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
  '# **Name**\n<p class="contact">Contact details</p>\n\nSummary\n\n## Experience\n### **Role** | **Company, Location** | *Dates*\n- Accomplishment\n\n## Education\n* **Degree** | University, Location | *Dates*\n\n## Skills\n* category: skill, skill'
);
grid.append(jobCard, createSkippedJobDescriptionCard(), resumeCard);
}

function createSidebarButton(id, label, style = '') {
const button = createUiElement('button', `w-full inline-flex items-center gap-2.5 text-left px-3 py-2.5 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer ${style}`);
button.type = 'button';
button.id = id;
const icon = createUiElement('span', 'inline-flex shrink-0');
icon.setAttribute('aria-hidden', 'true');
button.append(icon, createUiElement('span', '', label));
if (id === 'openPromptTemplateBtn') {
  icon.innerHTML = '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m16 4 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></svg>';
} else if (id === 'loadSampleBtn') {
  icon.innerHTML = '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 5h16v14H4zM8 9h8M8 13h5" /></svg>';
}
return button;
}

function buildSettingsSidebar() {
const mount = document.getElementById('sidebarMount');
const wrap = createUiElement('div', 'relative');
const toggle = createUiElement('button', 'inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer');
toggle.type = 'button';
toggle.setAttribute('aria-label', 'Open options');
toggle.setAttribute('aria-expanded', 'false');
toggle.setAttribute('aria-controls', 'optionsSidebar');
toggle.innerHTML = '<svg aria-hidden="true" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M4 6h16M4 12h16M4 18h16" /></svg>';
const panel = createUiElement('div', 'hidden fixed inset-0 z-50 flex h-[100dvh] w-full translate-x-full flex-col space-y-6 overflow-y-auto overscroll-contain bg-white dark:bg-slate-900 p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] transition-transform duration-300 ease-out md:absolute md:inset-auto md:right-0 md:top-full md:mt-2 md:h-auto md:max-h-[calc(100dvh-5rem)] md:w-[min(22rem,calc(100vw-2rem))] md:translate-x-0 md:rounded-2xl md:border md:border-slate-200 md:dark:border-slate-700 md:shadow-xl md:p-4');
panel.id = 'optionsSidebar';
panel.setAttribute('aria-label', 'Options');
panel.setAttribute('aria-hidden', 'true');
const panelHeader = createUiElement('div', 'flex items-center justify-between gap-4 mb-5 md:hidden');
panelHeader.append(createUiElement('h2', 'text-lg font-semibold text-slate-900 dark:text-white', 'Options'));
const closeButton = createUiElement('button', 'inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800');
closeButton.type = 'button';
closeButton.setAttribute('aria-label', 'Close options');
closeButton.innerHTML = '<svg aria-hidden="true" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="m6 6 12 12M18 6 6 18" /></svg>';
panelHeader.append(closeButton);
const actions = createUiElement('div', 'grid grid-cols-3 gap-2');
const promptButton = createSidebarButton('openPromptTemplateBtn', 'Edit prompt template');
promptButton.classList.add('col-span-2');
const modifiedBadge = createUiElement('span', 'hidden ml-2 px-1.5 py-0.5 text-[10px] font-semibold rounded bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300', 'Modified');
modifiedBadge.id = 'customTemplateBadge';
promptButton.querySelector('span:last-child').append(modifiedBadge);
const sampleButton = createSidebarButton('loadSampleBtn', 'Load sample', 'gap-1.5 px-2 text-xs text-sky-700 dark:text-sky-300');
actions.append(promptButton, sampleButton);

const modeWrap = createUiElement('div', 'space-y-2');
modeWrap.append(createUiElement('h2', 'text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400', 'Prompt workflow'));
const modeTabs = createUiElement('div', 'flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800');
modeTabs.setAttribute('role', 'tablist');
modeTabs.setAttribute('aria-label', 'Generation mode');
const manualTab = createUiElement('button', '', 'Manual');
manualTab.id = 'manualModeTab';
manualTab.type = 'button';
manualTab.setAttribute('role', 'tab');
manualTab.setAttribute('aria-controls', 'manualModePanel');
const autoTab = createUiElement('button', '', 'Automatic API');
autoTab.id = 'automaticModeTab';
autoTab.type = 'button';
autoTab.setAttribute('role', 'tab');
autoTab.setAttribute('aria-controls', 'apiSettingsFields');
modeTabs.append(manualTab, autoTab);
const manualPanel = createUiElement('p', 'text-xs leading-relaxed text-slate-600 dark:text-slate-300', 'Create a redacted prompt, then copy it into your preferred AI assistant.');
manualPanel.id = 'manualModePanel';
manualPanel.setAttribute('role', 'tabpanel');
const apiFields = createUiElement('div', 'hidden space-y-2');
apiFields.id = 'apiSettingsFields';
apiFields.setAttribute('role', 'tabpanel');
const serviceLabel = createUiElement('label', 'block text-xs font-medium text-slate-700 dark:text-slate-300', 'AI service');
const serviceSelect = createUiElement('select', 'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm');
serviceSelect.id = 'apiServiceSelect';
window.ApiServices.forEach((service) => {
  const option = createUiElement('option', '', service.label);
  option.value = service.id;
  serviceSelect.append(option);
});
const customServiceOption = createUiElement('option', '', 'Custom endpoint (OpenAI format)');
customServiceOption.value = 'custom';
serviceSelect.append(customServiceOption);
serviceLabel.append(serviceSelect);
const endpointLabel = createUiElement('label', 'hidden text-xs font-medium text-slate-700 dark:text-slate-300', 'Custom API endpoint URL');
const endpoint = createUiElement('input', 'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm');
endpoint.id = 'customEndpointInput';
endpoint.type = 'url';
endpoint.autocomplete = 'url';
endpoint.placeholder = 'https://api.example.com/v1/chat/completions';
endpointLabel.append(endpoint);
const modelLabel = createUiElement('label', 'block text-xs font-medium text-slate-700 dark:text-slate-300', 'Model name');
const model = createUiElement('input', 'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm');
model.id = 'apiModelInput';
model.type = 'text';
model.autocomplete = 'off';
model.placeholder = 'Model name';
modelLabel.append(model);
const keyLabel = createUiElement('label', 'block text-xs font-medium text-slate-700 dark:text-slate-300', 'API key (used only in memory)');
const key = createUiElement('input', 'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm');
key.id = 'apiKeyInput';
key.type = 'password';
key.autocomplete = 'off';
key.placeholder = 'Enter key for this session';
keyLabel.append(key);
const customConfigLabel = createUiElement('label', 'block text-xs font-medium text-slate-700 dark:text-slate-300', 'Custom JSON config');
const customConfig = createUiElement('textarea', 'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono resize-y');
customConfig.id = 'apiCustomConfigInput';
customConfig.rows = 4;
customConfig.placeholder = '{\n  "temperature": 0.7\n}';
customConfigLabel.append(customConfig);
apiFields.append(serviceLabel, endpointLabel, modelLabel, keyLabel, customConfigLabel, createUiElement('p', 'text-[11px] leading-relaxed text-amber-700 dark:text-amber-300', 'The key is never saved. It is sent directly to the selected service; use only trusted HTTPS endpoints.'));
modeWrap.append(modeTabs, manualPanel, apiFields);

const lengthWrap = createUiElement('div', 'space-y-2');
const lengthLabel = createUiElement('label', 'flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300', 'Cover letter length');
const lengthValue = createUiElement('span', 'font-mono');
lengthValue.id = 'coverLetterLengthValue';
lengthLabel.append(lengthValue);
const length = createUiElement('input', 'cover-letter-range w-full');
length.id = 'coverLetterLengthInput';
length.type = 'range';
length.min = '100';
length.max = '300';
length.step = '10';
lengthWrap.append(lengthLabel, length, createUiElement('p', 'text-[11px] text-slate-500 dark:text-slate-400', 'Requested word count is inserted into the prompt template.'));

const themeWrap = createUiElement('label', 'mt-auto flex items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-4 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer');
themeWrap.append(createUiElement('span', '', 'Dark mode'));
const theme = createUiElement('input', 'peer sr-only');
theme.id = 'themeToggleBtn';
theme.type = 'checkbox';
theme.setAttribute('role', 'switch');
theme.setAttribute('aria-label', 'Dark mode');
const switchTrack = createUiElement('span', 'relative h-6 w-11 rounded-full bg-slate-300 transition-colors peer-checked:bg-indigo-600 after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-indigo-500');
themeWrap.append(theme, switchTrack);

panel.append(panelHeader, actions, modeWrap, lengthWrap, themeWrap);
wrap.append(toggle, panel);
mount.append(wrap);

let panelCloseTimer = null;
function closePanel() {
  toggle.setAttribute('aria-expanded', 'false');
  panel.setAttribute('aria-hidden', 'true');
  if (window.matchMedia('(max-width: 767px)').matches && !panel.classList.contains('hidden')) {
    panel.classList.add('translate-x-full');
    clearTimeout(panelCloseTimer);
    panelCloseTimer = setTimeout(() => panel.classList.add('hidden'), 300);
  } else {
    panel.classList.add('hidden');
  }
}
function openPanel() {
  clearTimeout(panelCloseTimer);
  panel.classList.remove('hidden');
  toggle.setAttribute('aria-expanded', 'true');
  panel.setAttribute('aria-hidden', 'false');
  if (window.matchMedia('(max-width: 767px)').matches) {
    closeButton.focus();
    requestAnimationFrame(() => panel.classList.remove('translate-x-full'));
  } else {
    panel.classList.remove('translate-x-full');
  }
}
toggle.addEventListener('click', () => {
  if (panel.classList.contains('hidden')) openPanel();
  else closePanel();
});
closeButton.addEventListener('click', () => {
  closePanel();
  toggle.focus();
});
document.addEventListener('click', (event) => {
  if (!wrap.contains(event.target)) {
    closePanel();
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !panel.classList.contains('hidden')) {
    closePanel();
    toggle.focus();
  }
});
promptButton.addEventListener('click', closePanel);
document.getElementById('loadSampleBtn').addEventListener('click', closePanel);

const availableServiceIds = window.ApiServices.map((service) => service.id);
if (window.AppConfig.appSettings.serviceId !== 'custom' && !availableServiceIds.includes(window.AppConfig.appSettings.serviceId)) {
  window.AppConfig.appSettings.serviceId = window.ApiServices[0].id;
}
serviceSelect.value = window.AppConfig.appSettings.serviceId;
endpoint.value = window.AppConfig.appSettings.customEndpoint;
const selectedService = () => serviceSelect.value === 'custom'
  ? window.ApiServices.find((service) => service.id === 'openai')
  : window.ApiServices.find((service) => service.id === serviceSelect.value);
model.value = window.AppConfig.appSettings.model || selectedService().defaultModel;
endpointLabel.classList.toggle('hidden', serviceSelect.value !== 'custom');
endpointLabel.classList.toggle('block', serviceSelect.value === 'custom');
customConfig.value = window.AppConfig.appSettings.customConfig;
length.value = String(window.AppConfig.appSettings.coverLetterLength);
lengthValue.textContent = `${length.value} words`;

function setMode(mode) {
  window.AppConfig.appSettings.mode = mode;
  const isAutomatic = mode === 'auto';
  apiFields.classList.toggle('hidden', !isAutomatic);
  manualPanel.classList.toggle('hidden', isAutomatic);
  [[manualTab, !isAutomatic], [autoTab, isAutomatic]].forEach(([tab, active]) => {
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    tab.className = active
      ? 'flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm font-semibold shadow-sm'
      : 'flex-1 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-300 text-sm font-medium hover:text-slate-900 dark:hover:text-white';
  });
  document.getElementById('generatePromptBtn').querySelector('span').textContent =
    isAutomatic ? 'Generate Resume & Cover Letter' : 'Redact & Render Prompt';
  window.AppConfig.saveSettings();
}
manualTab.addEventListener('click', () => setMode('manual'));
autoTab.addEventListener('click', () => setMode('auto'));
modeTabs.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  const nextTab = event.target === manualTab ? autoTab : manualTab;
  nextTab.focus();
  setMode(nextTab === autoTab ? 'auto' : 'manual');
});
setMode(window.AppConfig.appSettings.mode);
document.getElementById('generatePromptBtn').querySelector('span').textContent =
  window.AppConfig.appSettings.mode === 'auto' ? 'Generate Resume & Cover Letter' : 'Redact & Render Prompt';
serviceSelect.addEventListener('change', () => {
  const service = selectedService();
  window.AppConfig.appSettings.serviceId = serviceSelect.value;
  window.AppConfig.appSettings.model = service.defaultModel;
  model.value = service.defaultModel;
  endpointLabel.classList.toggle('hidden', serviceSelect.value !== 'custom');
  endpointLabel.classList.toggle('block', serviceSelect.value === 'custom');
  window.AppConfig.saveSettings();
});
endpoint.addEventListener('change', () => {
  window.AppConfig.appSettings.customEndpoint = endpoint.value.trim();
  window.AppConfig.saveSettings();
});
model.addEventListener('change', () => {
  window.AppConfig.appSettings.model = model.value.trim();
  window.AppConfig.saveSettings();
});
customConfig.addEventListener('change', () => {
  window.AppConfig.appSettings.customConfig = customConfig.value.trim();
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
