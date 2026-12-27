/**
 * Optional server route for hosting this outside claude.ai (Vercel edge function format).
 * Set ANTHROPIC_API_KEY on the server and VITE_FEEL_API=/api/feel at build time.
 * Put your own rate limit in front of it before making it public.
 */
export const config = { runtime: 'edge' };

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  const { prompt } = await req.json().catch(() => ({}));
  if (typeof prompt !== 'string' || prompt.length > 9000) return new Response(null, { status: 400 });
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY ?? '', 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.FEEL_MODEL ?? 'claude-haiku-5-5', max_tokens: 1200, messages: [{ role: 'user', content: prompt }] }),
  });
  if (!res.ok) return new Response(null, { status: res.status === 429 ? 429 : 502 });
  const text: string = (await res.json()).content?.map((c: any) => c.text ?? '').join('') ?? '';
  try { return Response.json(JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1))); }
  catch { return new Response(null, { status: 502 }); }
}
