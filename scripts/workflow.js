function renderPrompt(showPrompt = true, appendSchema = true) {
const markdown = document.getElementById('resumeMarkdownInput').value.trim();
const jobDescription = document.getElementById('jobDescriptionInput').value.trim();
if (!markdown) {
  showToast('Please paste your Resume Inventory in Markdown first.', true);
  document.getElementById('resumeMarkdownInput').focus();
  return null;
}
const redacted = redactResumeObject(parseResumeMarkdown(markdown));
const safeJobDescription = jobDescription || '(No job description provided)';
const inventoryJson = JSON.stringify(redacted, null, 2);
const combinedInput = JSON.stringify({
  job_description: safeJobDescription,
  resume_inventory: redacted,
}, null, 2);
let prompt = window.AppConfig.activePromptTemplate
  .replace(/\{\{\s*resume_tailoring_prompt\s*\}\}/g, () => window.PROMPT_TEMPLATE_SECTIONS.resumeTailoring)
  .replace(/\{\{\s*cover_letter_prompt\s*\}\}/g, () => {
    const coverLetterLength = window.AppConfig.appSettings.coverLetterLength;
    return coverLetterLength < 300
      ? window.PROMPT_TEMPLATE_SECTIONS.coverLetterA
      : window.PROMPT_TEMPLATE_SECTIONS.coverLetterB;
  })
  .replace(/\{\{\s*job_description\s*\}\}/g, () => safeJobDescription)
  .replace(/\{\{\s*resume_inventory\s*\}\}/g, () => inventoryJson)
  .replace(/\{\{\s*input\s*\}\}/g, () => combinedInput)
  .replace(/\{\{\s*cover_letter_length\s*\}\}/g, () => String(window.AppConfig.appSettings.coverLetterLength));
Object.keys(window.AppConfig.customVariableValues).forEach((name) => {
  const escaped = escapeRegex(name);
  prompt = prompt.replace(new RegExp('\\{\\{\\s*' + escaped + '\\s*\\}\\}', 'g'), () => window.AppConfig.customVariableValues[name] || '');
});
if (appendSchema) prompt += buildJsonOutputSchemaExample();
renderedPromptOutput.value = prompt;
renderVaultBadges();
renderedPromptSection.classList.toggle('hidden', !showPrompt);
if (showPrompt) renderedPromptSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
return prompt;
}

async function generatePromptWorkflow() {
const isAutomatic = window.AppConfig.appSettings.mode === 'auto';
const prompt = renderPrompt(!isAutomatic, !isAutomatic);
if (!prompt) return;
document.getElementById('copyPromptBtn').classList.toggle('hidden', isAutomatic);
if (!isAutomatic) {
  showToast('Prompt rendered with sensitive information redacted.');
  return;
}
await requestCompletion(prompt);
}

async function requestCompletion(prompt) {
const serviceId = window.AppConfig.appSettings.serviceId;
const configuredService = window.ApiServices.find((service) => service.id === serviceId);
const service = serviceId === 'custom'
  ? {
      ...window.ApiServices.find((item) => item.id === 'openai'),
      id: 'custom',
      endpoint: window.AppConfig.appSettings.customEndpoint,
    }
  : configuredService;
const endpointValue = service?.endpoint || '';
const modelValue = document.getElementById('apiModelInput').value.trim();
const customConfigValue = document.getElementById('apiCustomConfigInput').value.trim();
const apiKey = document.getElementById('apiKeyInput').value;
if (!service || !endpointValue || !apiKey) {
  showToast('Select an API service, enter its required endpoint, and provide an API key.', true);
  return;
}
let endpoint;
try {
  endpoint = new URL(endpointValue);
} catch (error) {
  showToast('Enter a valid API endpoint URL.', true);
  return;
}
if (endpoint.protocol !== 'https:' && endpoint.hostname !== 'localhost' && endpoint.hostname !== '127.0.0.1') {
  showToast('Use HTTPS for API endpoints (HTTP is allowed for localhost).', true);
  return;
}
let customConfig = {};
if (customConfigValue) {
  try {
    customConfig = JSON.parse(customConfigValue);
  } catch (error) {
    showToast(`Custom JSON config is invalid: ${error.message}`, true);
    return;
  }
  if (!customConfig || typeof customConfig !== 'object' || Array.isArray(customConfig)) {
    showToast('Custom JSON config must be a JSON object.', true);
    return;
  }
}
window.AppConfig.appSettings.model = modelValue || service.defaultModel;
window.AppConfig.appSettings.customConfig = customConfigValue;
window.AppConfig.saveSettings();
const generateButton = document.getElementById('generatePromptBtn');
generateButton.disabled = true;
generateButton.querySelector('span').textContent = 'Generating…';
try {
  const response = await fetch(endpoint.href, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      [service.apiKeyHeader]: `${service.apiKeyPrefix || ''}${apiKey}`,
    },
    body: JSON.stringify({
      ...service.buildRequestBody({
        model: modelValue || service.defaultModel,
        prompt,
        schema: getResumeOutputSchema(),
      }),
      ...customConfig,
    }),
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 400);
    throw new Error(`API returned ${response.status}${detail ? `: ${detail}` : ''}`);
  }
  const data = await response.json();
  const content = service.parseResponse(data);
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('API response did not contain generated text.');
  }
  llmJsonInput.value = content;
  reconstructSection.classList.remove('hidden');
  reconstructOutput();
} catch (error) {
  showToast(`Automatic generation failed: ${error.message}`, true);
} finally {
  generateButton.disabled = false;
  generateButton.querySelector('span').textContent =
    window.AppConfig.appSettings.mode === 'auto' ? 'Generate Resume & Cover Letter' : 'Redact & Render Prompt';
}
}

function reconstructOutput() {
let rawJson = llmJsonInput.value.trim();
if (!rawJson) {
  showToast('Please paste the JSON response from your LLM.', true);
  llmJsonInput.focus();
  return false;
}
rawJson = rawJson.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
let parsedJson;
try {
  parsedJson = JSON.parse(rawJson);
} catch (error) {
  showToast(`Invalid JSON format: ${error.message}`, true);
  return false;
}
if (typeof parsedJson.cover_letter !== 'string' || !parsedJson.cover_letter.trim()) {
  showToast('The JSON response must include a non-empty "cover_letter" string.', true);
  return false;
}
const restored = restoreResumeObject(parsedJson);
const resumeMarkdown = serializeResumeToMarkdown(restored);
const coverMarkdown = serializeCoverLetterToMarkdown(restored, restored.cover_letter);
rawMarkdownOutput.value = resumeMarkdown;
window.finalCoverLetterMarkdown = coverMarkdown;
printableResumeArea.innerHTML = renderMarkdownToHtml(resumeMarkdown);
printableCoverLetterArea.innerHTML = renderMarkdownToHtml(coverMarkdown);
const fontSize = document.getElementById('fontSizeSelect').value;
[printableResumeArea, printableCoverLetterArea].forEach((area) => {
  area.style.setProperty('--resume-font-size', fontSize);
  area.style.fontSize = fontSize;
});
finalOutputTabsCard.classList.remove('hidden');
document.getElementById('documentExportControls').classList.remove('hidden');
activateOutputTab('preview');
finalOutputTabsCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
showToast('Resume and cover letter reconstructed with original details restored.');
return true;
}
