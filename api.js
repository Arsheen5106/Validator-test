/**
 * Call Claude API with streaming.
 * @param {string} apiKey  - Anthropic API key
 * @param {string} prompt  - Full prompt string
 * @param {function} onChunk - Called with accumulated text as it streams
 * @returns {Promise<string>} Full response text
 */
export async function callClaude(apiKey, prompt, onChunk) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-beta': 'messages-2023-12-15',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      stream: true,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${res.status}`);
  }

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let full = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    for (const line of dec.decode(value).split('\n')) {
      if (!line.startsWith('data: ')) continue;
      const d = line.slice(6).trim();
      if (d === '[DONE]') continue;
      try {
        const p = JSON.parse(d);
        if (p.type === 'content_block_delta' && p.delta?.text) {
          full += p.delta.text;
          onChunk(full);
        }
      } catch {}
    }
  }
  return full;
}

/** Extract CANDIDATE_SCORE JSON from response */
export const parseScore = (t) => {
  const m = t?.match(/CANDIDATE_SCORE:(\{[^\n]+\})/);
  try { return m ? JSON.parse(m[1]) : null; } catch { return null; }
};

/** Strip embedded JSON lines from display text */
export const stripMeta = (t) =>
  (t || '')
    .replace(/CANDIDATE_SCORE:\{[^\n]+\}/g, '')
    .replace(/SCORE_DIMENSIONS:\{[^\n]+\}/g, '')
    .trim();
