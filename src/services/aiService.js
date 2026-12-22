// AI Provider Adapter (PART 7.1, 7.2: configurable provider integration)
const axios = require('axios');
const config = require('../config/env');
const logger = require('../utils/logger');

const PROVIDER_CONFIGS = {
  anthropic: {
    baseUrl: 'https://api.anthropic.com/v1',
    endpoint: '/messages',
    formatRequest: (model, messages, options) => ({
      model,
      max_tokens: options.maxTokens || 1000,
      temperature: options.temperature || 0.3,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
    }),
    parseResponse: (response) => response.data.content[0]?.text || '',
  },
  openai: {
    baseUrl: 'https://api.openai.com/v1',
    endpoint: '/chat/completions',
    formatRequest: (model, messages, options) => ({
      model,
      max_tokens: options.maxTokens || 1000,
      temperature: options.temperature || 0.3,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
    }),
    parseResponse: (response) => response.data.choices[0]?.message?.content || '',
  },
  openai_compatible: {
    baseUrl: config.ai.baseUrl,
    endpoint: '/chat/completions',
    formatRequest: (model, messages, options) => ({
      model,
      max_tokens: options.maxTokens || 1000,
      temperature: options.temperature || 0.3,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
    }),
    parseResponse: (response) => response.data.choices[0]?.message?.content || '',
  },
};

class AIProviderAdapter {
  constructor() {
    this.provider = config.ai.provider;
    this.config = PROVIDER_CONFIGS[this.provider] || PROVIDER_CONFIGS.openai_compatible;
    this.apiKey = config.ai.apiKey;
    this.model = config.ai.model;
    this.timeout = config.ai.requestTimeoutMs;
    this.maxRetries = config.ai.maxRetries;
  }

  isAvailable() {
    return this.provider !== 'disabled' && this.apiKey && this.apiKey !== 'sk-ant-REPLACE_WITH_REAL_KEY';
  }

  async request(messages, options = {}) {
    if (!this.isAvailable()) {
      throw new Error('AI provider not configured or disabled');
    }

    const requestData = this.config.formatRequest(this.model, messages, options);
    const url = `${this.config.baseUrl}${this.config.endpoint}`;
    const headers = this.buildHeaders();

    let lastError;
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        const response = await axios.post(url, requestData, {
          headers,
          signal: controller.signal,
          validateStatus: (status) => status < 500, // Retry on 5xx
        });

        clearTimeout(timeoutId);

        if (response.status === 429) {
          const retryAfter = response.headers['retry-after'];
          const waitMs = retryAfter ? parseInt(retryAfter) * 1000 : Math.pow(2, attempt) * 1000;
          logger.warn('AI rate limited, retrying', { attempt, waitMs });
          await new Promise(r => setTimeout(r, waitMs));
          continue;
        }

        if (response.status === 401) {
          throw new Error('Invalid AI API key');
        }
        if (response.status === 403) {
          throw new Error('AI API access forbidden');
        }
        if (response.status === 404) {
          throw new Error('AI model not found');
        }
        if (response.status >= 500) {
          throw new Error(`AI provider error: ${response.status}`);
        }

        return this.config.parseResponse(response);
      } catch (err) {
        lastError = err;
        if (err.name === 'AbortError' || err.code === 'ECONNABORTED') {
          logger.debug(`AI request timeout`, { attempt });
        } else if (err.response?.status === 429) {
          continue; // Will retry
        } else if (err.response?.status >= 400 && err.response?.status < 500) {
          // Don't retry client errors
          throw err;
        } else {
          logger.debug(`AI request error`, { attempt, error: err.message });
        }
        if (attempt < this.maxRetries) {
          await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000 + Math.random() * 500));
        }
      }
    }

    throw lastError || new Error('AI request failed after retries');
  }

  buildHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (this.provider === 'anthropic') {
      headers['x-api-key'] = this.apiKey;
      headers['anthropic-version'] = '2023-06-01';
    } else {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }
    return headers;
  }
}

const aiAdapter = new AIProviderAdapter();

/**
 * Interpret fragrance using AI (PART 7.6: AI-assisted research, not invention)
 * Returns AI-generated description clearly labeled as interpretation
 */
async function interpretFragrance(fragrance) {
  if (!aiAdapter.isAvailable()) {
    return null;
  }

  const prompt = buildInterpretationPrompt(fragrance);

  try {
    const response = await aiAdapter.request([
      { role: 'system', content: 'You are a fragrance expert. Provide a concise, evocative interpretation of the fragrance based on its notes and characteristics. Do not invent facts. Label opinions as interpretations.' },
      { role: 'user', content: prompt },
    ], { maxTokens: 500, temperature: 0.4 });

    return response.trim();
  } catch (err) {
    logger.warn('AI interpretation failed', { error: err.message, fragranceId: fragrance.id });
    return null;
  }
}

/**
 * Normalize note names using AI
 */
async function normalizeNoteNames(notes) {
  if (!aiAdapter.isAvailable() || !notes.length) return notes;
  // Could batch normalize but keeping simple
  return notes;
}

function buildInterpretationPrompt(fragrance) {
  const parts = [];
  parts.push(`Fragrance: ${fragrance.brand} ${fragrance.name} ${fragrance.concentration || ''} ${fragrance.variant || ''}`.trim());
  if (fragrance.topNotes?.length) parts.push(`Top: ${fragrance.topNotes.join(', ')}`);
  if (fragrance.heartNotes?.length) parts.push(`Heart: ${fragrance.heartNotes.join(', ')}`);
  if (fragrance.baseNotes?.length) parts.push(`Base: ${fragrance.baseNotes.join(', ')}`);
  if (fragrance.seasons?.length) parts.push(`Seasons: ${fragrance.seasons.join(', ')}`);
  if (fragrance.occasions?.length) parts.push(`Occasions: ${fragrance.occasions.join(', ')}`);

  parts.push('\nWrite a 2-3 sentence interpretation of this fragrance character. Focus on the olfactory experience. Do not state facts not in the notes.');
  return parts.join('\n');
}

/**
 * Generate fragrance comparison summary using AI
 */
async function compareFragrances(fragrances) {
  if (!aiAdapter.isAvailable() || fragrances.length < 2) return null;

  const prompt = fragrances.map((f, i) =>
    `${i + 1}. ${f.brand} ${f.name} (${f.concentration || '?'}) - Top: ${f.topNotes?.join(', ')}; Heart: ${f.heartNotes?.join(', ')}; Base: ${f.baseNotes?.join(', ')}`
  ).join('\n');

  try {
    const response = await aiAdapter.request([
      { role: 'system', content: 'Compare these fragrances. Highlight key similarities and differences in character, notes, and suitable occasions. Be concise.' },
      { role: 'user', content: prompt },
    ], { maxTokens: 600, temperature: 0.3 });

    return response.trim();
  } catch (err) {
    logger.warn('AI comparison failed', { error: err.message });
    return null;
  }
}

module.exports = {
  interpretFragrance,
  normalizeNoteNames,
  compareFragrances,
  aiAdapter,
  isAvailable: () => aiAdapter.isAvailable(),
};
