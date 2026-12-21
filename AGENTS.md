# AI Agent Guide

## Project overview

VibeResume LITE is a browser-based resume-tailoring app. It parses and redacts resume data locally, renders a prompt for manual use, or sends the prompt to a configured AI service for automatic generation. The app uses plain JavaScript and classic scripts; no package manager or build step is required for normal development.

## Repository layout

- `index.html` contains the application UI and defines the classic-script load order.
- `scripts/app.js` initializes the app and shared configuration.
- `scripts/resume-core.js` handles resume parsing, redaction, restoration, and serialization.
- `scripts/workflow.js` renders the prompt and manages generation/reconstruction.
- `scripts/template-ui.js` handles template variables, module expansion, and the prompt editor.
- `scripts/providers/` contains provider-specific request and response handling.
- `prompts/` contains the main template and reusable prompt modules.
- `scripts/build_single_file.py` creates the optional standalone `vibeResumeLite.html`.

## Prompt template conventions

- Keep the main template in `prompts/prompt-main.js` as one array entry per output line, joined with `"\n"`.
- Use `<<RESUME_TAILORING_PROMPT>>` and `<<COVER_LETTER_PROMPT>>` for the two reusable prompt modules. Module expansion is implemented in `scripts/template-ui.js`; keep the editor's insert-token buttons in `index.html` synchronized.
- Use `{{resume_inventory}}` and `{{job_description}}` for the separate prompt inputs. `scripts/workflow.js` substitutes their redacted inventory JSON and job-description text.
- Existing templates may also use `{{input}}` for the combined JSON input and `{{cover_letter_length}}` for the configured length. Preserve these supported variables.
- The cover-letter module is selected by configured word count in `scripts/template-ui.js`; keep that selection consistent for both rendered prompts and the template editor.

## Safety and data handling

- Preserve local redaction before any prompt is rendered or sent to a provider.
- Never persist API keys or add credentials to source files.
- Keep requests in the browser and do not add server-side data collection without an explicit product requirement.
- Avoid changing resume facts or restoration behavior when modifying prompt generation.

## Validation

- Run `node --check` on modified JavaScript files.
- Test prompt rendering when changing template tokens or module expansion; verify both module content and separate input substitutions.
- Run `python3 scripts/build_single_file.py` when changes affect bundled output. The generated `vibeResumeLite.html` is a build artifact and should not be committed unless explicitly requested.
