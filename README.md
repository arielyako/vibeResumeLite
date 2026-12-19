# VibeResume LITE

A browser-based resume tailoring tool. It redacts private details locally, then either copies a generated prompt for use with a separate AI platform or sends a structured-output request to a configured AI service.

Resume inventory is saved in browser storage until **Clear** is selected. Prompt template and generation preferences are also remembered; API keys are never persisted and must be entered again for each browser session. Automatic mode supports Google Gemini Interactions (default) and OpenAI, with provider-specific endpoints, authentication, structured JSON schemas, and response parsing defined in `js/api-services.js`. A custom endpoint can also be selected and uses the OpenAI Chat Completions request format. In every case, the API key is sent directly from the browser, so use only a trusted HTTPS service. Custom JSON config values are merged into the request body and override defaults, including the model or temperature.

The generated response includes both a tailored resume and a cover letter. Set the desired cover letter length (100–300 words) in **Options**. Both documents can be previewed, printed/saved as PDF, and downloaded as Markdown.
