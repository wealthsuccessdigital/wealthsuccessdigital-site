// Private AI-detection endpoint. Needs PANGRAM_API_KEY and DETECTOR_PASSCODE in Vercel.
const crypto = require('crypto');

const API = 'https://text.external-api.pangram.com';
const MIN_WORDS = 50;
const MAX_WORDS = 3000;

const hash = (s) => crypto.createHash('sha256').update(String(s)).digest();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function pangram(path, options) {
  const r = await fetch(API + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.PANGRAM_API_KEY },
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) throw new Error('Pangram returned ' + r.status);
  return r.json();
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (code, error) => res.status(code).json({ error });

  if (req.method !== 'POST') return fail(405, 'Use POST.');
  const { PANGRAM_API_KEY, DETECTOR_PASSCODE } = process.env;
  if (!PANGRAM_API_KEY || !DETECTOR_PASSCODE) return fail(500, 'The detector is not configured yet.');

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  } catch (err) {
    return fail(400, 'Invalid request.');
  }

  if (!crypto.timingSafeEqual(hash(body.passcode || ''), hash(DETECTOR_PASSCODE))) {
    await sleep(1000); // slows down guessing
    return fail(401, 'Wrong passcode.');
  }

  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const words = text ? text.split(/\s+/).length : 0;
  if (words < MIN_WORDS || words > MAX_WORDS) {
    return fail(400, `Paste between ${MIN_WORDS} and ${MAX_WORDS} words (you have ${words}).`);
  }

  try {
    const { task_id } = await pangram('/task', {
      method: 'POST',
      body: JSON.stringify({ text, model: process.env.PANGRAM_MODEL || 'pangram-4' }),
    });

    const deadline = Date.now() + 40000;
    while (Date.now() < deadline) {
      await sleep(1000);
      const result = await pangram('/task/' + encodeURIComponent(task_id), { method: 'GET' });
      if (result.stage === 'STAGE_FAILED') return fail(502, 'Pangram could not analyse this text.');
      if (result.stage === 'STAGE_SUCCESS') {
        return res.status(200).json({
          headline: result.headline,
          fraction_ai: result.fraction_ai,
          fraction_ai_assisted: result.fraction_ai_assisted,
          fraction_human: result.fraction_human,
          // Segment positions index into this text, which Pangram may have normalised.
          text: result.text,
          segments: (result.windows || []).map((w) => ({
            start: w.start_index,
            end: w.end_index,
            label: w.label,
            confidence: w.confidence,
          })),
        });
      }
    }
    return fail(504, 'Pangram took too long. Try again.');
  } catch (err) {
    console.error(err.message);
    return fail(502, 'Could not reach Pangram. Check your credit balance and API key.');
  }
};
