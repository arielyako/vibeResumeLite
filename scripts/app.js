let toastTimeout = null;

function showToast(message, isError = false) {
const toast = document.getElementById('toast');
const icon = document.getElementById('toastIcon');
document.getElementById('toastMessage').textContent = message;
icon.textContent = isError ? '!' : '\u2713';
icon.className = isError ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold';
toast.classList.remove('hidden');
requestAnimationFrame(() => toast.classList.remove('translate-y-2', 'opacity-0'));
if (toastTimeout) clearTimeout(toastTimeout);
toastTimeout = setTimeout(() => {
  toast.classList.add('translate-y-2', 'opacity-0');
  setTimeout(() => toast.classList.add('hidden'), 300);
}, 2800);
}

function copyTextToClipboard(text) {
if (navigator.clipboard && window.isSecureContext) {
  return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
}
const helper = document.createElement('textarea');
helper.value = text;
helper.setAttribute('readonly', '');
helper.style.position = 'fixed';
helper.style.top = '-9999px';
document.body.append(helper);
helper.select();
let success = false;
try {
  success = document.execCommand('copy');
} catch (error) {
  success = false;
}
helper.remove();
return Promise.resolve(success);
}

document.title = window.AppConfig.APP_NAME;
document.getElementById('headerAppTitle').textContent = window.AppConfig.APP_NAME;

const jobDescriptionInput = document.getElementById('jobDescriptionInput');
const resumeMarkdownInput = document.getElementById('resumeMarkdownInput');
const renderedPromptSection = document.getElementById('renderedPromptSection');
const renderedPromptOutput = document.getElementById('renderedPromptOutput');
const redactionVaultBadges = document.getElementById('redactionVaultBadges');
const reconstructSection = document.getElementById('reconstructSection');
const llmJsonInput = document.getElementById('llmJsonInput');
const finalOutputTabsCard = document.getElementById('finalOutputTabsCard');
const printableResumeArea = document.getElementById('printableResumeArea');
const printableCoverLetterArea = document.getElementById('printableCoverLetterArea');
const rawMarkdownOutput = document.getElementById('rawMarkdownOutput');
const printRoot = document.getElementById('print-root');
const fontSizeSelect = document.getElementById('fontSizeSelect');

try {
  resumeMarkdownInput.value = localStorage.getItem(window.AppConfig.INVENTORY_KEY) || '';
} catch (error) {
  showToast('Saved resume inventory could not be loaded.', true);
}
resumeMarkdownInput.addEventListener('input', () => {
  try {
    localStorage.setItem(window.AppConfig.INVENTORY_KEY, resumeMarkdownInput.value);
  } catch (error) {
    showToast('Resume inventory could not be saved in this browser.', true);
  }
});

const themeToggle = document.getElementById('themeToggleBtn');
themeToggle.checked = document.documentElement.classList.contains('dark');
themeToggle.setAttribute('aria-checked', String(themeToggle.checked));
themeToggle.addEventListener('change', () => {
  const isDark = themeToggle.checked;
  document.documentElement.classList.toggle('dark', isDark);
  themeToggle.setAttribute('aria-checked', String(isDark));
  try {
    localStorage.setItem('resume_redactor_theme', isDark ? 'dark' : 'light');
  } catch (error) {
    showToast('Theme preference could not be saved.', true);
  }
});

function activateOutputTab(tabName) {
const tabs = [
  ['preview', document.getElementById('tabPreviewBtn'), document.getElementById('panelPreview')],
  ['raw', document.getElementById('tabRawMdBtn'), document.getElementById('panelRawMd')],
  ['cover', document.getElementById('tabCoverLetterBtn'), document.getElementById('panelCoverLetter')],
];
tabs.forEach(([name, button, panel]) => {
  const active = name === tabName;
  button.setAttribute('aria-selected', String(active));
  panel.classList.toggle('hidden', !active);
  button.className = active
    ? 'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs transition cursor-pointer'
    : 'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer';
});
}

document.getElementById('tabPreviewBtn').addEventListener('click', () => activateOutputTab('preview'));
document.getElementById('tabRawMdBtn').addEventListener('click', () => activateOutputTab('raw'));
document.getElementById('tabCoverLetterBtn').addEventListener('click', () => activateOutputTab('cover'));

fontSizeSelect.addEventListener('change', () => {
  [printableResumeArea, printableCoverLetterArea, printRoot].forEach((area) => {
    area.style.setProperty('--resume-font-size', fontSizeSelect.value);
    area.style.fontSize = fontSizeSelect.value;
  });
});

function renderVaultBadges() {
redactionVaultBadges.replaceChildren();
const pills = [];
if (window.localVault.header.name) pills.push(['Name', window.localVault.header.name]);
if (window.localVault.header.contactHtml) pills.push(['Contact Block', 'Stripped & Saved']);
const totalDates = window.localVault.dates.experience.filter(Boolean).length +
  window.localVault.dates.projects.filter(Boolean).length +
  window.localVault.dates.education.filter(Boolean).length;
if (totalDates) pills.push(['Dates Omitted', `${totalDates} ranges`]);
const totalLinks = window.localVault.projectLinks.filter(Boolean).length;
if (totalLinks) pills.push(['Project URLs', `${totalLinks} links`]);
Object.entries(window.localVault.tokenToCompany).forEach(([token, original]) => pills.push([token, original]));
Object.entries(window.localVault.tokenToUniversity).forEach(([token, original]) => pills.push([token, original]));
Object.entries(window.localVault.tokenToLocation).forEach(([token, original]) => pills.push([token, original]));
if (!pills.length) {
  redactionVaultBadges.append(createUiElement('span', 'text-xs text-slate-400', 'No sensitive entities detected.'));
  return;
}
pills.forEach(([label, value]) => {
  const span = createUiElement('span', 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300');
  const strong = createUiElement('strong', 'text-sky-600 dark:text-sky-400', `${label}:`);
  span.append(strong, createUiElement('span', '', value));
  redactionVaultBadges.append(span);
});
}

document.getElementById('loadSampleBtn').addEventListener('click', () => {
  jobDescriptionInput.value = window.SAMPLE_JOB_DESCRIPTION;
  resumeMarkdownInput.value = window.SAMPLE_RESUME_MARKDOWN;
  resumeMarkdownInput.dispatchEvent(new Event('input'));
  showToast('Loaded sample data (Saiba Momoi)');
});

document.getElementById('clearAllBtn').addEventListener('click', () => {
  jobDescriptionInput.value = '';
  resumeMarkdownInput.value = '';
  try {
    localStorage.removeItem(window.AppConfig.INVENTORY_KEY);
  } catch (error) {
    showToast('Resume inventory could not be cleared from storage.', true);
  }
  renderedPromptOutput.value = '';
  llmJsonInput.value = '';
  rawMarkdownOutput.value = '';
  printableResumeArea.replaceChildren();
  printableCoverLetterArea.replaceChildren();
  printRoot.replaceChildren();
  renderedPromptSection.classList.add('hidden');
  reconstructSection.classList.add('hidden');
  finalOutputTabsCard.classList.add('hidden');
  document.getElementById('documentExportControls').classList.add('hidden');
  document.getElementById('apiKeyInput').value = '';
  showToast('Inputs and outputs cleared');
});

document.getElementById('generatePromptBtn').addEventListener('click', generatePromptWorkflow);
document.getElementById('copyPromptBtn').addEventListener('click', async () => {
  const prompt = renderedPromptOutput.value;
  if (!prompt.trim()) return;
  const copied = await copyTextToClipboard(prompt);
  reconstructSection.classList.remove('hidden');
  reconstructSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  showToast(copied ? 'Rendered prompt copied! Step 3 unlocked below.' : 'Clipboard access failed. Copy the prompt manually.', !copied);
});
document.getElementById('reconstructBtn').addEventListener('click', reconstructOutput);
document.getElementById('copyRawMdBtn').addEventListener('click', async () => {
  const markdown = document.getElementById('tabCoverLetterBtn').getAttribute('aria-selected') === 'true'
    ? window.finalCoverLetterMarkdown || ''
    : rawMarkdownOutput.value;
  const copied = await copyTextToClipboard(markdown);
  showToast(copied ? 'Final resume Markdown copied.' : 'Clipboard access failed.', !copied);
});

function printDocument(documentType) {
const html = documentType === 'cover'
  ? printableCoverLetterArea.innerHTML
  : printableResumeArea.innerHTML;
if (!html.trim()) {
  showToast(`Generate the ${documentType === 'cover' ? 'cover letter' : 'resume'} first.`, true);
  return;
}
printRoot.innerHTML = html;
printRoot.style.setProperty('--resume-font-size', fontSizeSelect.value);
printRoot.style.fontSize = fontSizeSelect.value;
window.print();
}

function downloadMarkdown(filename, markdown) {
if (!markdown.trim()) {
  showToast('Generate this document before downloading.', true);
  return;
}
const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
const url = URL.createObjectURL(blob);
const link = document.createElement('a');
link.href = url;
link.download = filename;
document.body.append(link);
link.click();
link.remove();
URL.revokeObjectURL(url);
}

document.getElementById('printResumeBtn').addEventListener('click', () => printDocument('resume'));
document.getElementById('printCoverLetterBtn').addEventListener('click', () => printDocument('cover'));
document.getElementById('downloadResumeBtn').addEventListener('click', () => downloadMarkdown('resume.md', rawMarkdownOutput.value));
document.getElementById('downloadCoverLetterBtn').addEventListener('click', () => downloadMarkdown('cover-letter.md', window.finalCoverLetterMarkdown || ''));

window.activateOutputTab = activateOutputTab;
window.renderVaultBadges = renderVaultBadges;
window.printableResumeArea = printableResumeArea;
window.printableCoverLetterArea = printableCoverLetterArea;
window.rawMarkdownOutput = rawMarkdownOutput;
window.llmJsonInput = llmJsonInput;
window.finalOutputTabsCard = finalOutputTabsCard;
window.reconstructSection = reconstructSection;
window.renderedPromptSection = renderedPromptSection;
window.renderedPromptOutput = renderedPromptOutput;
window.showToast = showToast;
