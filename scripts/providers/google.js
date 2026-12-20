function buildGoogleRequestBody({ model: modelName, prompt, schema }) {
  return {
    model: modelName,
    input: prompt,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema,
    },
  };
}

function parseGoogleInteractionResponse(data) {
  if (!Array.isArray(data?.steps)) return '';

  return data.steps
    .filter((item) => item?.type === 'model_output' && Array.isArray(item.content))
    .flatMap((item) => item.content)
    .filter((item) => item?.type === 'text' && typeof item.text === 'string')
    .map((item) => item.text)
    .join('');
}

window.GoogleProvider = {
  buildRequestBody: buildGoogleRequestBody,
  parseResponse: parseGoogleInteractionResponse,
};
