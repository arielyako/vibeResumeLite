# VibeResume LITE

<div style="text-align: center;">
  <a href="https://arielyako.github.io/vibeResumeLite/" target="_blank">
    <img src="https://capsule-render.vercel.app/api?type=blur&height=300&color=gradient&text=%F0%9F%9A%80Demo&strokeWidth=2&section=footer&reversal=true&fontAlign=50&stroke=E0E0E0&fontSize=55&textBg=false">
  </a>
</div>

A browser-based resume tailoring tool. It redacts private details locally, then either copies a generated prompt for use with a separate AI platform or sends a structured-output request to a configured AI service.

Resume inventory is saved in browser storage until **Clear** is selected. Prompt template and generation preferences are also remembered; API keys are never persisted and must be entered again for each browser session. Automatic mode supports Google Gemini Interactions (default) and OpenAI, with service configuration in `scripts/api-services.js` and provider-specific request and response functions in `scripts/providers/`. A custom endpoint can also be selected and uses the OpenAI Chat Completions request format. In every case, the API key is sent directly from the browser, so use only a trusted HTTPS service. Custom JSON config values are merged into the request body and override defaults, including the model or temperature.

The generated response includes both a tailored resume and a cover letter. Set the desired cover letter length (100–300 words) in **Options**. Both documents can be previewed, printed/saved as PDF, and downloaded as Markdown.

The default prompt is in [`scripts/prompt-template.md`](scripts/prompt-template.md) and can be edited directly. The app fetches this file at startup, so serve the project over HTTP instead of opening `index.html` directly (for example, run `python3 -m http.server 8000` and open `http://localhost:8000`).
