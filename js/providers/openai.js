function buildOpenAIRequestBody({ model: modelName, prompt, schema }) {
  return {
    model: modelName,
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

function parseOpenAIChatCompletion(data) {
  const content = data.choices?.[0]?.message?.content;
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .filter((item) => item?.type === 'text' && typeof item.text === 'string')
      .map((item) => item.text)
      .join('');
  }
  return '';
}

window.OpenAIProvider = {
  buildRequestBody: buildOpenAIRequestBody,
  parseResponse: parseOpenAIChatCompletion,
};
