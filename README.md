# VibeResume LITE

<div style="text-align: center;">
  <a href="https://arielyako.github.io/vibeResumeLite/" style="
    display: inline-block;
    background-color: #7dd3fc;
    color: white;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 16px;
    font-weight: 700;
    text-decoration: none;
    padding: 12px 28px;
    border-radius: 9999px;
    box-shadow: 0 4px 10px rgba(125, 211, 252, 0.4);
  ">
    🚀 Live Demo
  </a>
</div>

A browser-based resume tailoring tool. It redacts private details locally, then either copies a generated prompt for use with a separate AI platform or sends a structured-output request to a configured AI service.

Resume inventory is saved in browser storage until **Clear** is selected. Prompt template and generation preferences are also remembered; API keys are never persisted and must be entered again for each browser session. Automatic mode supports Google Gemini Interactions (default) and OpenAI, with service configuration in `scripts/api-services.js` and provider-specific request and response functions in `scripts/providers/`. A custom endpoint can also be selected and uses the OpenAI Chat Completions request format. In every case, the API key is sent directly from the browser, so use only a trusted HTTPS service. Custom JSON config values are merged into the request body and override defaults, including the model or temperature.

The generated response includes both a tailored resume and a cover letter. Set the desired cover letter length (100–300 words) in **Options**. Both documents can be previewed, printed/saved as PDF, and downloaded as Markdown.

The default prompt is in [`scripts/prompt-template.md`](scripts/prompt-template.md) and can be edited directly. The app fetches this file at startup, so serve the project over HTTP instead of opening `index.html` directly (for example, run `python3 -m http.server 8000` and open `http://localhost:8000`).
