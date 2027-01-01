// HeroStory Cloudflare Worker
// Safety rules (never change):
// - Fixed server-side lists only: parent free text never reaches the image model.
// - Admin-only book generation per request (protects API cost & enforces review).
// - Never log or store uploaded child photos.
// - Keep Gemini safety filters ON.

const OUTFIT = {
  animals: 'khaki explorer shirt and long trousers',
  jobs: 'colorful work overalls over a t-shirt',
  heroes: 'full-body hero suit with a cape',
  princess: 'long-sleeved ankle-length royal outfit with a small crown',
  football: 'football jersey, shorts and long socks',
  cartoon: 'bright hoodie and jeans',
  dino: 'explorer jacket and long trousers',
  space: 'full astronaut suit',
  bedtime: 'long-sleeved pajamas',
};

const ROLE = {
  astronaut: 'full astronaut suit',
  doctor: 'white doctor coat over clothes',
  police: 'child-sized police costume',
  fire: 'firefighter costume with helmet',
  pilot: 'pilot costume with cap',
  vet: 'vet coat over clothes',
  chef: 'chef jacket, apron and hat',
  farmer: 'overalls and straw hat',
};

const SCENE = [
  'waving at home',
  'discovering a magical new place',
  'walking forward smiling',
  'receiving a mission',
  'thinking about a puzzle',
  'doing a good deed',
  'being applauded by cartoon characters',
  'sleeping under a blanket in bed',
];

const ORDER_STATUSES = new Set(['new', 'confirmed', 'printed', 'shipped', 'delivered', 'cancelled']);
const PAYMENT_STATUSES = new Set(['unpaid', 'paid', 'refunded']);
const PRICE_BASE_DH = 149;
const PRICE_CUSTOM_DH = 50;
const MAX_REGENS_PER_BOOK = 5;
const IMAGE_TIMEOUT_MS = 30_000;
const MAX_IMAGE_PAYLOAD_BYTES = 8_000_000;
const MA_PHONE_RE = /^(\+212|0)[5-7]\d{8}$/;
const REF_RE = /^HS-[A-F0-9]{8}$/;
const BOOK_LANGS = new Set(['fr', 'ar', 'en']);
const BLOCKED_TEXT_RE = /\b(nude|naked|sex|porn|kill|murder|blood|weapon|gun|drug|alcohol|suicide|hate|slur|sexe|nu|nue|tuer|sang|arme|drogue|alcool)\b|إباحي|عاري|قتل|مخدرات|دم|سلاح|انتحار/i;

// Explicit safety filters kept ON (never turn off for children's content).
const GEMINI_SAFETY_SETTINGS = [
  { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
  { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
  { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
  { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
];

function moderateParentText(...values) {
  for (const v of values) {
    if (typeof v !== 'string') continue;
    if (v.length > 300) return false;
    if (BLOCKED_TEXT_RE.test(v)) return false;
  }
  return true;
}

function validateStory(obj, expectedLang) {
  if (!obj || typeof obj !== 'object') return false;
  if (typeof obj.title !== 'string' || !obj.title.trim() || obj.title.length > 120) return false;
  if (obj.language !== expectedLang) return false;
  if (typeof obj.character_bible !== 'string' || !obj.character_bible.trim() || obj.character_bible.length > 400) return false;
  if (!Array.isArray(obj.pages) || obj.pages.length !== 8) return false;
  for (let i = 0; i < 8; i++) {
    const pg = obj.pages[i];
    if (!pg || typeof pg !== 'object') return false;
    if (pg.page_number !== i + 1) return false;
    if (typeof pg.text !== 'string' || !pg.text.trim() || pg.text.length > 350) return false;
    if (typeof pg.scene_prompt !== 'string' || !pg.scene_prompt.trim() || pg.scene_prompt.length > 300) return false;
    if (pg.layout_hint !== 'art-top' && pg.layout_hint !== 'art-bottom') return false;
  }
  return true;
}

function buildStoryPrompt(spec) {
  const langName = { fr: 'French', ar: 'Modern Standard Arabic (clear and child-friendly)', en: 'English' }[spec.lang];
  return [
    `Write a wholesome, gentle 8-page illustrated children's picture book in ${langName}.`,
    `Hero: ${spec.name}, age ${spec.age}, gender ${spec.gender}. Use strictly correct gender and age grammar in ${langName}.`,
    `Theme: ${spec.themeLabel}. Role: ${spec.roleLabel || 'young hero'}. Value: ${spec.valueLabel || 'confidence'}.`,
    spec.notes ? `Safe parent note: ${spec.notes}` : '',
    `Safety rules: completely age-appropriate, kind, positive, fully clothed character, no violence, no fear, no personal data.`,
    `Return ONLY valid JSON matching exactly this shape:`,
    `{"title":"...","language":"${spec.lang}","character_bible":"...","pages":[{"page_number":1,"text":"1-2 short sentences","scene_prompt":"short cartoon scene description without any text in image","layout_hint":"art-top"}]}`,
    `Include exactly 8 pages numbered 1 to 8, alternating "art-top" and "art-bottom" layout_hint. Page 8 is a calm happy ending/bedtime.`,
  ].filter(Boolean).join('\n');
}

async function callGroqStory(env, spec) {
  const model = env.GROQ_MODEL || 'llama-3.3-70b-versatile';
  const url = 'https://api.groq.com/openai/v1/chat/completions';
  const prompt = buildStoryPrompt(spec);
  const payload = JSON.stringify({
    model,
    temperature: 0.7,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: 'You are a wholesome children\'s picture-book author. Output only a single valid JSON object matching the requested schema.',
      },
      { role: 'user', content: prompt },
    ],
  });

  for (let attempt = 0; attempt < 2; attempt++) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), IMAGE_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${env.GROK_API_KEY}`,
        },
        body: payload,
        signal: ac.signal,
      });
      clearTimeout(timer);
      const json = await res.json().catch(() => ({}));
      const rawText = json.choices?.[0]?.message?.content?.trim() || '';

      if (res.ok && rawText) {
        try {
          const story = JSON.parse(rawText);
          if (validateStory(story, spec.lang)) return { ok: true, story, provider: 'groq' };
        } catch {
          // Retry once on malformed JSON below.
        }
      }

      if ((res.status === 429 || res.status >= 500 || res.ok) && attempt === 0) {
        await new Promise((r) => setTimeout(r, 800));
        continue;
      }
      console.error('groq_story_error', res.status, json.error?.type || 'invalid_schema');
      return { ok: false, status: 502, error: 'invalid_story_output' };
    } catch (err) {
      clearTimeout(timer);
      const isTimeout = err?.name === 'AbortError';
      if (attempt === 0 && !isTimeout) continue;
      console.error('groq_story_exception', isTimeout ? 'timeout' : 'network_error');
      return { ok: false, status: 504, error: isTimeout ? 'timeout' : 'network_error' };
    }
  }
  return { ok: false, status: 502, error: 'upstream_error' };
}

async function callGeminiStory(env, spec) {
  const model = env.STORY_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const prompt = buildStoryPrompt(spec);

  const payload = JSON.stringify({
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0.7 },
    safetySettings: GEMINI_SAFETY_SETTINGS,
  });

  for (let attempt = 0; attempt < 2; attempt++) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), IMAGE_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: payload,
        signal: ac.signal,
      });
      clearTimeout(timer);
      const json = await res.json().catch(() => ({}));
      const blockReason = json.promptFeedback?.blockReason;
      const candidate = json.candidates?.[0];
      const finishReason = candidate?.finishReason;

      if (blockReason || finishReason === 'SAFETY') {
        return { ok: false, status: 422, error: 'safety_blocked' };
      }

      const rawText = candidate?.content?.parts?.map((p) => p.text || '').join('').trim() || '';
      if (res.ok && rawText) {
        try {
          const story = JSON.parse(rawText);
          if (validateStory(story, spec.lang)) return { ok: true, story };
        } catch {
          // Retry once on malformed JSON below.
        }
      }

      if ((res.status === 429 || res.status >= 500 || res.ok) && attempt === 0) {
        await new Promise((r) => setTimeout(r, 800));
        continue;
      }
      console.error('gemini_story_error', res.status, finishReason || 'invalid_schema');
      return { ok: false, status: 502, error: 'invalid_story_output' };
    } catch (err) {
      clearTimeout(timer);
      const isTimeout = err?.name === 'AbortError';
      if (attempt === 0 && !isTimeout) continue;
      return { ok: false, status: 504, error: isTimeout ? 'timeout' : 'network_error' };
    }
  }
  return { ok: false, status: 502, error: 'upstream_error' };
}

// Explicit safety filters are defined above callGeminiStory.

const send = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) diff |= ab[i] ^ bb[i];
  return diff === 0;
}

const TTS_VOICES = {
  fr: { languageCode: 'fr-FR', name: 'fr-FR-Neural2-A' },
  ar: { languageCode: 'ar-XA', name: 'ar-XA-Wavenet-A' },
  en: { languageCode: 'en-US', name: 'en-US-Neural2-F' },
};

async function sha256Hex(input) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function synthesizeGoogleTTS(env, text, lang) {
  const voice = TTS_VOICES[lang] || TTS_VOICES.fr;
  const url = 'https://texttospeech.googleapis.com/v1/text:synthesize';
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 20_000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-goog-api-key': env.GOOGLE_TTS_API_KEY,
      },
      body: JSON.stringify({
        input: { text },
        voice,
        audioConfig: { audioEncoding: 'MP3', speakingRate: 0.92 },
      }),
      signal: ac.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      console.error('google_tts_error', res.status);
      return { ok: false, status: 502, error: 'tts_upstream_error' };
    }
    const json = await res.json().catch(() => ({}));
    if (!json.audioContent) return { ok: false, status: 502, error: 'tts_empty_audio' };
    return { ok: true, bytes: base64ToBytes(json.audioContent) };
  } catch (err) {
    clearTimeout(timer);
    const isTimeout = err?.name === 'AbortError';
    return { ok: false, status: 504, error: isTimeout ? 'timeout' : 'network_error' };
  }
}

function isAdmin(req, env) {
  // Prefer Cloudflare Access in production (JWT verified by Access at edge).
  if (env.CF_ACCESS_AUD && req.headers.get('cf-access-authenticated-user-email')) {
    return true;
  }
  const auth = req.headers.get('authorization') || '';
  if (!env.ADMIN_TOKEN || !auth.startsWith('Bearer ')) return false;
  return timingSafeEqual(auth.slice(7), env.ADMIN_TOKEN);
}

async function checkRateLimit(env, key, limit, windowSec) {
  const now = Math.floor(Date.now() / 1000);
  const bucket = `${key}:${Math.floor(now / windowSec)}`;
  const resetAt = (Math.floor(now / windowSec) + 1) * windowSec;
  try {
    await env.DB.prepare(
      'INSERT INTO rate_limits (bucket, count, reset_at) VALUES (?, 1, ?) ON CONFLICT(bucket) DO UPDATE SET count = count + 1'
    ).bind(bucket, resetAt).run();
    const row = await env.DB.prepare('SELECT count FROM rate_limits WHERE bucket = ?').bind(bucket).first();
    // Opportunistic cleanup of expired buckets.
    if (Math.random() < 0.05) {
      await env.DB.prepare('DELETE FROM rate_limits WHERE reset_at < ?').bind(now).run();
    }
    return (row?.count ?? 0) <= limit;
  } catch {
    // Fail open only if rate_limits table has not been migrated yet.
    return true;
  }
}

function clientIp(req) {
  return req.headers.get('cf-connecting-ip') || 'local';
}

function cleanStr(v, max) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

function computeAmount({ isCustom, format }) {
  // Printed price is confirmed separately by phone (no deposit required).
  return PRICE_BASE_DH + (isCustom ? PRICE_CUSTOM_DH : 0) + (format === 'printed' ? 0 : 0);
}

async function callGeminiImage(env, { prompt, mime, data }) {
  const model = env.IMAGE_MODEL || 'gemini-2.5-flash-image';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const payload = JSON.stringify({
    contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mime, data } }] }],
    safetySettings: GEMINI_SAFETY_SETTINGS,
  });

  for (let attempt = 0; attempt < 2; attempt++) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), IMAGE_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-goog-api-key': env.GEMINI_API_KEY,
        },
        body: payload,
        signal: ac.signal,
      });
      clearTimeout(timer);

      const json = await res.json().catch(() => ({}));
      const blockReason = json.promptFeedback?.blockReason;
      const candidate = json.candidates?.[0];
      const finishReason = candidate?.finishReason;

      if (blockReason || finishReason === 'SAFETY' || finishReason === 'IMAGE_SAFETY') {
        return { ok: false, status: 422, error: 'safety_blocked' };
      }

      const out = candidate?.content?.parts?.find((p) => p.inlineData)?.inlineData;
      if (res.ok && out?.data && out?.mimeType) {
        return { ok: true, image: `data:${out.mimeType};base64,${out.data}` };
      }

      if ((res.status === 429 || res.status >= 500) && attempt === 0) {
        await new Promise((r) => setTimeout(r, 800));
        continue;
      }
      // Log status/reason only — NEVER log request body or photo.
      console.error('gemini_image_error', res.status, finishReason || json.error?.status || 'unknown');
      return { ok: false, status: 502, error: 'upstream_error' };
    } catch (err) {
      clearTimeout(timer);
      const isTimeout = err?.name === 'AbortError';
      if (attempt === 0 && !isTimeout) continue;
      return { ok: false, status: 504, error: isTimeout ? 'timeout' : 'network_error' };
    }
  }
  return { ok: false, status: 502, error: 'upstream_error' };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    const method = req.method;
    const ip = clientIp(req);

    try {
      // --- Admin routes (strictly protected) ---
      if (p.startsWith('/api/admin/')) {
        if (!isAdmin(req, env)) return send(401, { error: 'unauthorized' });

        // List orders (never contains child photos)
        if (p === '/api/admin/orders' && method === 'GET') {
          const rows = (
            await env.DB.prepare(
              'SELECT ref, name, phone, amount, format, child_age, child_gender, book_lang, theme, is_custom_theme, role, value_key, city, address, status, payment_status, regens_used, image_cost_cents, audio_cost_cents, created, updated FROM orders ORDER BY created DESC LIMIT 200'
            ).all()
          ).results;
          return send(200, rows);
        }

        // Update order status / payment_status
        if (p.startsWith('/api/admin/orders/') && method === 'POST') {
          const ref = p.split('/').pop() || '';
          if (!REF_RE.test(ref)) return send(400, { error: 'invalid_ref' });
          const body = await req.json().catch(() => ({}));
          const updates = [];
          const binds = [];

          // Backward compatibility: legacy 'paid' maps to payment_status='paid' & status='confirmed'.
          if (body.status === 'paid') {
            updates.push('payment_status = ?', 'status = ?');
            binds.push('paid', 'confirmed');
          } else {
            if (body.status !== undefined) {
              if (!ORDER_STATUSES.has(body.status)) return send(400, { error: 'invalid_status' });
              updates.push('status = ?');
              binds.push(body.status);
            }
            if (body.payment_status !== undefined) {
              if (!PAYMENT_STATUSES.has(body.payment_status)) return send(400, { error: 'invalid_payment_status' });
              updates.push('payment_status = ?');
              binds.push(body.payment_status);
            }
          }
          if (!updates.length) return send(400, { error: 'nothing_to_update' });
          updates.push('updated = CURRENT_TIMESTAMP');
          binds.push(ref);
          await env.DB.prepare(`UPDATE orders SET ${updates.join(', ')} WHERE ref = ?`).bind(...binds).run();
          return send(200, { ok: true });
        }

        // Admin-only story LLM generation (Groq primary, Gemini fallback; schema-validated 8-page JSON, moderated parent text)
        if (p === '/api/admin/story' && method === 'POST') {
          if (!env.GROK_API_KEY && !env.GEMINI_API_KEY) return send(500, { error: 'missing_api_key' });
          const body = await req.json().catch(() => ({}));
          const lang = BOOK_LANGS.has(body.lang) ? body.lang : 'fr';
          const name = cleanStr(body.name, 30);
          const age = Number(body.age);
          const gender = ['boy', 'girl', 'other'].includes(body.gender) ? body.gender : 'other';
          const themeLabel = cleanStr(body.themeLabel, 80);
          const roleLabel = cleanStr(body.roleLabel, 80);
          const valueLabel = cleanStr(body.valueLabel, 80);
          const notes = cleanStr(body.notes, 240);

          if (!name || !Number.isInteger(age) || age < 2 || age > 12 || !themeLabel) {
            return send(400, { error: 'invalid_story_input' });
          }
          if (!moderateParentText(name, themeLabel, roleLabel, valueLabel, notes)) {
            return send(422, { error: 'moderation_blocked' });
          }

          const spec = { lang, name, age, gender, themeLabel, roleLabel, valueLabel, notes };
          let result;
          if (env.GROK_API_KEY) {
            result = await callGroqStory(env, spec);
            if (!result.ok && env.GEMINI_API_KEY) {
              result = await callGeminiStory(env, spec);
            }
          } else {
            result = await callGeminiStory(env, spec);
          }
          if (!result.ok) return send(result.status, { error: result.error });
          return send(200, result.story);
        }

        // Admin-only Google Cloud TTS audio generation cached in private R2 (regenerates on text change)
        if (p === '/api/admin/audio' && method === 'POST') {
          if (!env.GOOGLE_TTS_API_KEY) return send(501, { error: 'tts_not_configured' });
          if (!env.AUDIO_BUCKET) return send(501, { error: 'r2_not_configured' });
          const body = await req.json().catch(() => ({}));
          const ref = cleanStr(body.ref, 20);
          const lang = BOOK_LANGS.has(body.lang) ? body.lang : 'fr';
          const pageNum = Number(body.page);
          const text = cleanStr(body.text, 400);

          if (!REF_RE.test(ref) || !Number.isInteger(pageNum) || pageNum < 0 || pageNum > 8 || !text) {
            return send(400, { error: 'invalid_audio_input' });
          }
          if (!moderateParentText(text)) return send(422, { error: 'moderation_blocked' });

          const hash = await sha256Hex(`${lang}:${text}`);
          const key = `audio/${ref}/p${pageNum}-${hash}.mp3`;
          const latestKey = `audio/${ref}/p${pageNum}.json`;

          const existing = await env.AUDIO_BUCKET.head(key);
          if (existing) {
            await env.AUDIO_BUCKET.put(latestKey, JSON.stringify({ key, lang, hash }));
            return send(200, { cached: true, url: `/api/audio/${ref}/${pageNum}` });
          }

          const synth = await synthesizeGoogleTTS(env, text, lang);
          if (!synth.ok) return send(synth.status, { error: synth.error });

          await env.AUDIO_BUCKET.put(key, synth.bytes, {
            httpMetadata: { contentType: 'audio/mpeg' },
          });
          await env.AUDIO_BUCKET.put(latestKey, JSON.stringify({ key, lang, hash }));
          // Google Neural2/WaveNet ~$16 / 1M chars -> ~0.0016 cents per char (rounded up min 1 cent per book batch).
          const estCents = Math.max(1, Math.round((text.length / 1_000_000) * 1600));
          await env.DB.prepare(
            'UPDATE orders SET audio_cost_cents = audio_cost_cents + ?, updated = CURRENT_TIMESTAMP WHERE ref = ?'
          ).bind(estCents, ref).run();
          return send(200, { cached: false, url: `/api/audio/${ref}/${pageNum}` });
        }

        // Admin-only image generation per approved request (photo is NEVER stored or logged)
        if (p === '/api/admin/image' && method === 'POST') {
          if (!env.GEMINI_API_KEY) return send(500, { error: 'missing_api_key' });
          const raw = await req.text();
          if (raw.length > MAX_IMAGE_PAYLOAD_BYTES) return send(413, { error: 'payload_too_large' });
          let parsed;
          try {
            parsed = JSON.parse(raw);
          } catch {
            return send(400, { error: 'invalid_json' });
          }

          const { ref, image, theme, role, scene, variant = 0, isRegen = false } = parsed;
          const match = /^data:(image\/(?:jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(image || '');
          if (!match) return send(400, { error: 'invalid_image' });
          const [, mime, data] = match;

          // If tied to an order ref, verify order exists and enforce regen cap.
          if (ref !== undefined) {
            if (!REF_RE.test(ref)) return send(400, { error: 'invalid_ref' });
            const row = await env.DB.prepare('SELECT regens_used, status FROM orders WHERE ref = ?').bind(ref).first();
            if (!row) return send(404, { error: 'order_not_found' });
            if (row.status === 'cancelled') return send(409, { error: 'order_cancelled' });
            if (isRegen && row.regens_used >= MAX_REGENS_PER_BOOK) {
              return send(429, { error: 'regen_limit_reached', max: MAX_REGENS_PER_BOOK });
            }
          }

          // Fixed server-side lists ONLY — no parent free text ever reaches the image model.
          const safeScene = typeof scene === 'number' && Number.isInteger(scene) && scene >= 0 && scene < SCENE.length ? scene : undefined;
          const outfit = safeScene === 7 ? OUTFIT.bedtime : ROLE[role] || OUTFIT[theme] || 'comfortable colorful clothes';
          const prompt = `Wholesome children's picture-book cartoon illustration, clearly drawn, not photorealistic. The main character is based on the reference: keep the same face shape, eyes, nose, hair and skin tone. Fully clothed: ${outfit}. ${safeScene === undefined ? 'Character portrait, plain background' : `Scene: ${SCENE[safeScene]}`}. Variation ${Number(variant) || 0}. No text or letters.`;

          const result = await callGeminiImage(env, { prompt, mime, data });
          if (!result.ok) return send(result.status, { error: result.error });

          // Track estimated image cost (placeholder 4 cents/image) & regen count.
          if (ref) {
            await env.DB.prepare(
              'UPDATE orders SET regens_used = regens_used + ?, image_cost_cents = image_cost_cents + ?, updated = CURRENT_TIMESTAMP WHERE ref = ?'
            ).bind(isRegen ? 1 : 0, 4, ref).run();
          }
          return send(200, { image: result.image });
        }

        return send(404, { error: 'not_found' });
      }

      // --- Public order submission (rate-limited, server-priced) ---
      if (p === '/api/orders' && method === 'POST') {
        if (!(await checkRateLimit(env, `orders:${ip}`, 10, 3600))) {
          return send(429, { error: 'rate_limited' });
        }
        const body = await req.json().catch(() => ({}));
        const name = cleanStr(body.name, 60);
        const phone = cleanStr(body.phone, 20);
        if (!name || !MA_PHONE_RE.test(phone)) {
          return send(400, { error: 'invalid_contact' });
        }
        const isCustom = Boolean(body.custom);
        const format = body.format === 'printed' ? 'printed' : 'digital';
        const amount = computeAmount({ isCustom, format });
        const city = format === 'printed' ? cleanStr(body.city, 60) : '';
        const address = format === 'printed' ? cleanStr(body.address, 200) : '';
        const childAge = Number.isInteger(Number(body.age)) && Number(body.age) >= 2 && Number(body.age) <= 12 ? Number(body.age) : null;
        const childGender = ['boy', 'girl', 'other'].includes(body.gender) ? body.gender : null;
        const bookLang = ['fr', 'ar', 'en'].includes(body.lang) ? body.lang : 'fr';
        const theme = cleanStr(body.theme, 40);
        const role = cleanStr(body.role, 40);
        const valueKey = cleanStr(body.value, 40);

        const ref = 'HS-' + crypto.randomUUID().slice(0, 8).toUpperCase();
        await env.DB.prepare(
          'INSERT INTO orders (ref, name, phone, amount, format, child_age, child_gender, book_lang, theme, is_custom_theme, role, value_key, city, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(ref, name, phone, amount, format, childAge, childGender, bookLang, theme, isCustom ? 1 : 0, role, valueKey, city, address).run();

        return send(201, { ref, amount, status: 'new', payment_status: 'unpaid' });
      }

      // --- Public order status lookup (rate-limited, minimal fields) ---
      if (p.startsWith('/api/orders/') && method === 'GET') {
        if (!(await checkRateLimit(env, `order_get:${ip}`, 60, 600))) {
          return send(429, { error: 'rate_limited' });
        }
        const ref = p.split('/').pop() || '';
        if (!REF_RE.test(ref)) return send(400, { error: 'invalid_ref' });
        const row = await env.DB.prepare('SELECT status, payment_status, amount, format FROM orders WHERE ref = ?').bind(ref).first();
        return row ? send(200, row) : send(404, { error: 'not_found' });
      }

      // --- Parent self-service data deletion (requires matching phone OR admin) ---
      if (p.startsWith('/api/orders/') && method === 'DELETE') {
        if (!(await checkRateLimit(env, `order_del:${ip}`, 10, 3600))) {
          return send(429, { error: 'rate_limited' });
        }
        const ref = p.split('/').pop() || '';
        if (!REF_RE.test(ref)) return send(400, { error: 'invalid_ref' });
        if (isAdmin(req, env)) {
          await env.DB.prepare('DELETE FROM orders WHERE ref = ?').bind(ref).run();
          return send(200, { deleted: true });
        }
        const body = await req.json().catch(() => ({}));
        const phone = cleanStr(body.phone, 20);
        if (!MA_PHONE_RE.test(phone)) return send(400, { error: 'invalid_phone' });
        const row = await env.DB.prepare('SELECT phone FROM orders WHERE ref = ?').bind(ref).first();
        if (!row) return send(404, { error: 'not_found' });
        if (!timingSafeEqual(row.phone, phone)) return send(403, { error: 'phone_mismatch' });
        await env.DB.prepare('DELETE FROM orders WHERE ref = ?').bind(ref).run();
        return send(200, { deleted: true });
      }

      // --- Private R2 audio streaming (admin OR matching order phone header) ---
      if (p.startsWith('/api/audio/') && method === 'GET') {
        if (!env.AUDIO_BUCKET) return send(501, { error: 'r2_not_configured' });
        const parts = p.split('/').filter(Boolean); // ['api','audio',ref,page]
        const ref = parts[2] || '';
        const pageNum = Number(parts[3]);
        if (!REF_RE.test(ref) || !Number.isInteger(pageNum) || pageNum < 0 || pageNum > 8) {
          return send(400, { error: 'invalid_audio_path' });
        }
        if (!isAdmin(req, env)) {
          const phone = cleanStr(req.headers.get('x-order-phone') || '', 20);
          if (!MA_PHONE_RE.test(phone)) return send(401, { error: 'unauthorized' });
          const row = await env.DB.prepare('SELECT phone FROM orders WHERE ref = ?').bind(ref).first();
          if (!row || !timingSafeEqual(row.phone, phone)) return send(403, { error: 'forbidden' });
        }
        const ptr = await env.AUDIO_BUCKET.get(`audio/${ref}/p${pageNum}.json`);
        if (!ptr) return send(404, { error: 'audio_not_found' });
        const { key } = await ptr.json();
        const obj = await env.AUDIO_BUCKET.get(key);
        if (!obj) return send(404, { error: 'audio_not_found' });
        return new Response(obj.body, {
          status: 200,
          headers: {
            'content-type': 'audio/mpeg',
            'cache-control': 'private, max-age=3600',
            'x-content-type-options': 'nosniff',
          },
        });
      }

      // --- Public /api/image is disabled (admin alone generates books per request) ---
      if (p === '/api/image') {
        return send(403, { error: 'admin_only_generation' });
      }

      return send(404, { error: 'not_found' });
    } catch (err) {
      console.error('worker_error', err?.message || 'unknown');
      return send(500, { error: 'internal_error' });
    }
  },
};
