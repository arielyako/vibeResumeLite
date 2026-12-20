window.ApiServices = [
  {
    id: 'google',
    label: 'Google Gemini',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/interactions',
    apiKeyHeader: 'x-goog-api-key',
    defaultModel: 'gemini-helium',
    buildRequestBody: window.GoogleProvider.buildRequestBody,
    parseResponse: window.GoogleProvider.parseResponse,
  },
  {
    id: 'openai',
    label: 'OpenAI',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    apiKeyHeader: 'Authorization',
    apiKeyPrefix: 'Bearer ',
    defaultModel: 'gpt-4o-mini',
    buildRequestBody: window.OpenAIProvider.buildRequestBody,
    parseResponse: window.OpenAIProvider.parseResponse,
  },
];
