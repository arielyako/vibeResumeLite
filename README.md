# VibeResume LITE

A browser-based resume tailoring tool. It redacts private details locally, then either copies a generated prompt for use with a separate AI platform or sends it to the Gemini Interactions API.

Resume inventory is saved in browser storage until **Clear** is selected. Prompt template and generation preferences are also remembered; API keys are never persisted and must be entered again for each browser session. In automatic mode, the API key is sent directly from the browser to the configured endpoint, so use only a trusted HTTPS service. The default endpoint is `https://generativelanguage.googleapis.com/v1beta/interactions` and the default model is `gemini-helium`. Custom JSON config values are merged into the request body and override defaults, including the model, input, or temperature.

The generated response includes both a tailored resume and a cover letter. Set the desired cover letter length (100–300 words) in **Options**. Both documents can be previewed, printed/saved as PDF, and downloaded as Markdown.
