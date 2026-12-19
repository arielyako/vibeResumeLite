# VibeResume LITE

A browser-based resume tailoring tool. It redacts private details locally, then either copies a generated prompt for use with a separate AI platform or sends it to an OpenAI-compatible chat completions endpoint.

Resume inventory is saved in browser storage until **Clear** is selected. Prompt template and generation preferences are also remembered; API keys are never persisted and must be entered again for each browser session. In automatic mode, the API key is sent directly from the browser to the configured endpoint, so use only a trusted HTTPS service. Automatic mode uses the `gpt-4o-mini` model name.

The generated response includes both a tailored resume and a cover letter. Set the desired cover letter length (100–300 words) in **Options**. Both documents can be previewed, printed/saved as PDF, and downloaded as Markdown.
