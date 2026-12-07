/**
 * Zlang AI proxy — a Cloudflare Worker that keeps your Anthropic API key
 * secret. The Zlang front end sends small JSON requests here; this Worker
 * calls the Claude API and returns short JSON answers.
 *
 * Deploy:  cd worker && npx wrangler deploy
 * Secret:  npx wrangler secret put ANTHROPIC_API_KEY
 * Then paste the Worker URL into Zlang → Profile → Settings → AI helper URL.
 */

const LANG_NAME = { en: 'English', fr: 'French', zh: 'Mandarin Chinese' };

function cors(origin, allowed) {
  const ok = !allowed || allowed === '*' || allowed.split(',').map((s) => s.trim()).includes(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin || '*' : 'null',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };
}

function prompt(body) {
  const lang = LANG_NAME[body.lang] ?? 'the target language';
  const term = String(body.term ?? '').slice(0, 80);
  const meaning = String(body.meaning ?? '').slice(0, 200);
  if (body.task === 'grade') {
    const answer = String(body.answer ?? '').slice(0, 400);
    return `You grade a learner of ${lang} slang. The slang "${term}" means: "${meaning}".
The learner wrote (an explanation or an example sentence): "${answer}".
Is it essentially correct? Be generous with wording, strict on meaning.
Reply ONLY with JSON: {"correct": true|false, "feedback": "<one short, friendly sentence in English>"}`;
  }
  if (body.task === 'explain') {
    return `Explain the ${lang} slang "${term}" (meaning: "${meaning}") to a university student in English.
Give: when people use it, who says it, one extra natural example with translation, and one thing to avoid.
Max 70 words. Reply ONLY with JSON: {"text": "<explanation>"}`;
  }
  return null;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = cors(origin, env.ALLOWED_ORIGIN);
    if (request.method === 'OPTIONS') return new Response(null, { headers });
    if (request.method !== 'POST') return new Response('{"error":"POST only"}', { status: 405, headers });

    let body;
    try { body = await request.json(); } catch { return new Response('{"error":"bad json"}', { status: 400, headers }); }
    const p = prompt(body);
    if (!p) return new Response('{"error":"unknown task"}', { status: 400, headers });

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: env.MODEL || 'claude-haiku-5-5',
        max_tokens: 300,
        messages: [{ role: 'user', content: p }]
      })
    });
    if (!res.ok) return new Response('{"error":"upstream"}', { status: 502, headers });
    const data = await res.json();
    const text = data?.content?.[0]?.text ?? '';
    const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
    try {
      return new Response(JSON.stringify(JSON.parse(json)), { headers });
    } catch {
      return new Response(JSON.stringify(body.task === 'grade' ? { correct: false, feedback: 'Could not grade this one.' } : { text }), { headers });
    }
  }
};
