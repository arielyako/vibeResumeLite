const applicationScripts = [
  './providers/google.js',
  './providers/openai.js',
  './api-services.js',
  './sample-data.js',
  './resume-core.js',
  './ui.js',
  './template-ui.js',
  './workflow.js',
  './app.js',
];

function loadScript(source) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL(source, import.meta.url);
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Failed to load ${source}`));
    document.body.append(script);
  });
}

async function startApplication() {
  const response = await fetch(new URL('./prompt-template.md', import.meta.url));
  if (!response.ok) {
    throw new Error(`Failed to load prompt-template.md (${response.status})`);
  }
  window.DEFAULT_PROMPT_TEMPLATE = await response.text();

  for (const source of applicationScripts) {
    await loadScript(source);
  }
}

startApplication().catch((error) => {
  const notice = document.createElement('p');
  notice.className = 'm-4 rounded-lg bg-rose-100 p-4 text-rose-900';
  notice.setAttribute('role', 'alert');
  notice.textContent = `The app could not start: ${error.message}`;
  document.body.prepend(notice);
  console.error('Application startup failed.', error);
});
