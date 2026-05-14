import { useState, useEffect } from 'react';

export const PROVIDERS = {
  ANTHROPIC: 'anthropic',
  OPENAI: 'openai',
  GEMINI: 'gemini',
  OPENROUTER: 'openrouter'
};

const SYSTEM_PROMPT = `You are a vocabulary learning assistant. The user will provide a word. 
Your task is to return a JSON object with the following structure exactly:
{
  "word": "the word queried",
  "pronunciation": "/phonetic spelling/",
  "partOfSpeech": "Noun, Verb, Adjective, etc.",
  "meaning": "Clear, plain-language definition of the word.",
  "tone": "Positive, Negative, Formal, Casual, Neutral, etc. (choose 1-2)",
  "examples": [
    "3-5 example sentences using the word clearly in context."
  ],
  "collocations": [
    "common word 1",
    "common word 2",
    "common word 3"
  ],
  "similarWords": [
    {
      "word": "similar word 1",
      "nuance": "How it differs from the queried word."
    },
    {
      "word": "similar word 2",
      "nuance": "How it differs from the queried word."
    }
  ]
}
Ensure the output is valid JSON and nothing else. No markdown wrappers.`;

export function useAIProvider() {
  const [provider, setProvider] = useState(() => localStorage.getItem('ai_provider') || PROVIDERS.OPENAI);
  const [apiKeys, setApiKeys] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ai_keys')) || {};
    } catch {
      return {};
    }
  });

  const [openRouterModel, setOpenRouterModel] = useState(() => localStorage.getItem('ai_or_model') || 'anthropic/claude-3.5-sonnet');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  useEffect(() => {
    localStorage.setItem('ai_provider', provider);
  }, [provider]);

  useEffect(() => {
    localStorage.setItem('ai_keys', JSON.stringify(apiKeys));
  }, [apiKeys]);

  useEffect(() => {
    localStorage.setItem('ai_or_model', openRouterModel);
  }, [openRouterModel]);

  const setKey = (providerName, key) => {
    setApiKeys(prev => ({ ...prev, [providerName]: key }));
  };

  const currentKey = apiKeys[provider];

  const parseJSON = (text) => {
    try {
      const match = text.match(/```(?:json)?\n([\s\S]*?)\n```/);
      return JSON.parse(match ? match[1] : text);
    } catch (err) {
      console.error("Failed to parse JSON:", text);
      throw new Error("Invalid response format from AI");
    }
  };

  const fetchAnthropic = async (word, key) => {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20240620',
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: word }]
      })
    });
    if (!res.ok) throw new Error(`Anthropic Error: ${res.status}`);
    const json = await res.json();
    return parseJSON(json.content[0].text);
  };

  const fetchOpenAI = async (word, key) => {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: word }
        ],
        response_format: { type: 'json_object' }
      })
    });
    if (!res.ok) throw new Error(`OpenAI Error: ${res.status}`);
    const json = await res.json();
    return parseJSON(json.choices[0].message.content);
  };

  const fetchOpenRouter = async (word, key) => {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin,
        'X-Title': 'Lumina Vocab'
      },
      body: JSON.stringify({
        model: openRouterModel,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: word }
        ]
      })
    });
    if (!res.ok) throw new Error(`OpenRouter Error: ${res.status}`);
    const json = await res.json();
    return parseJSON(json.choices[0].message.content);
  };

  const fetchGemini = async (word, key) => {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: { text: SYSTEM_PROMPT } },
        contents: [{ parts: [{ text: word }] }],
        generationConfig: { response_mime_type: "application/json" }
      })
    });
    if (!res.ok) throw new Error(`Gemini Error: ${res.status}`);
    const json = await res.json();
    return parseJSON(json.candidates[0].content.parts[0].text);
  };

  const queryWord = async (word) => {
    if (!word.trim()) return;
    if (!currentKey) {
      setError(`Please set an API key for ${provider}`);
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setData(null);

    try {
      let result;
      if (provider === PROVIDERS.ANTHROPIC) {
        result = await fetchAnthropic(word, currentKey);
      } else if (provider === PROVIDERS.OPENAI) {
        result = await fetchOpenAI(word, currentKey);
      } else if (provider === PROVIDERS.GEMINI) {
        result = await fetchGemini(word, currentKey);
      } else if (provider === PROVIDERS.OPENROUTER) {
        result = await fetchOpenRouter(word, currentKey);
      }
      setData(result);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to fetch data');
    } finally {
      setIsLoading(false);
    }
  };

  const testConnection = async (testProvider, testKey) => {
    if (!testKey) throw new Error("API key is empty");
    try {
      if (testProvider === PROVIDERS.ANTHROPIC) {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'x-api-key': testKey,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true',
            'content-type': 'application/json'
          },
          body: JSON.stringify({
            model: 'claude-3-5-sonnet-20240620',
            max_tokens: 5,
            messages: [{ role: 'user', content: 'test' }]
          })
        });
        if (!res.ok) throw new Error(`Anthropic Error: ${res.status}`);
      } else if (testProvider === PROVIDERS.OPENAI) {
        const res = await fetch('https://api.openai.com/v1/models', {
          headers: { 'Authorization': `Bearer ${testKey}` }
        });
        if (!res.ok) throw new Error(`OpenAI Error: ${res.status}`);
      } else if (testProvider === PROVIDERS.GEMINI) {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${testKey}`);
        if (!res.ok) throw new Error(`Gemini Error: ${res.status}`);
      } else if (testProvider === PROVIDERS.OPENROUTER) {
        const res = await fetch('https://openrouter.ai/api/v1/auth/key', {
          headers: { 'Authorization': `Bearer ${testKey}` }
        });
        if (!res.ok) throw new Error(`OpenRouter Error: ${res.status}`);
      }
      return true;
    } catch (err) {
      throw err;
    }
  };

  return {
    provider,
    setProvider,
    apiKeys,
    setKey,
    currentKey,
    queryWord,
    testConnection,
    isLoading,
    error,
    data,
    setData,
    PROVIDERS,
    openRouterModel,
    setOpenRouterModel
  };
}
