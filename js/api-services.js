function parseGoogleInteractionResponse(data) {
  if (typeof data.output_text === 'string') return data.output_text;
  if (Array.isArray(data.outputs)) {
    return data.outputs
      .filter((item) => item?.type === 'text')
      .map((item) => item.text || '')
      .join('');
  }
  return '';
}

function parseOpenAIChatCompletion(data) {
  const content = data.choices?.[0]?.message?.content;
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .filter((item) => item?.type === 'text')
      .map((item) => item.text || '')
      .join('');
  }
  return '';
}

function buildOpenAIRequestBody({ model, prompt, schema }) {
  return {
    model,
    messages: [{ role: 'user', content: prompt }],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'resume_and_cover_letter',
        strict: true,
        schema,
      },
    },
  };
}

window.ApiServices = [
  {
    id: 'google',
    label: 'Google Gemini',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/interactions',
    apiKeyHeader: 'x-goog-api-key',
    defaultModel: 'google-helium',
    buildRequestBody({ model, prompt, schema }) {
      return {
        model,
        input: prompt,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
      };
    },
    parseResponse: parseGoogleInteractionResponse,
  },
  {
    id: 'openai',
    label: 'OpenAI',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    apiKeyHeader: 'Authorization',
    apiKeyPrefix: 'Bearer ',
    defaultModel: 'gpt-4o-mini',
    buildRequestBody: buildOpenAIRequestBody,
    parseResponse: parseOpenAIChatCompletion,
  },
];
