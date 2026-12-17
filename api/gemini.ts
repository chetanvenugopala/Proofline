let lastRequestAt = 0;
declare const process: { env: Record<string, string | undefined> };
const MAX_PROMPT_CHARS = 100_000;

async function durableRateLimit(identifier: string) {
  const url = process.env.UPSTASH_REDIS_REST_URL; const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return { allowed: false, configured: false };
  const key = `proofline:gemini:${identifier.replace(/[^a-zA-Z0-9:_-]/g, "_")}`;
  const response = await fetch(`${url}/pipeline`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify([["INCR", key], ["EXPIRE", key, 60]]) });
  if (!response.ok) return { allowed: false, configured: true };
  const values = await response.json() as { result?: number }[]; return { allowed: Number(values?.[0]?.result) <= 10, configured: true };
}

export default async function handler(request: { method?: string; body?: { prompt?: string } }, response: { status: (code: number) => { json: (body: unknown) => void }; setHeader: (name: string, value: string) => void }) {
  response.setHeader("Cache-Control", "no-store");
  if (request.method !== "POST") return response.status(405).json({ error: "Method not allowed" });
  const prompt = request.body?.prompt?.trim();
  if (!prompt || prompt.length > MAX_PROMPT_CHARS) return response.status(400).json({ error: "Prompt is required and must be under 100,000 characters." });
  const forwarded = request as { headers?: Record<string, string | string[] | undefined> }; const identifier = String(forwarded.headers?.["x-forwarded-for"] || "unknown").split(",")[0].trim();
  const limit = await durableRateLimit(identifier); if (limit.configured ? !limit.allowed : Date.now() - lastRequestAt < 4000) return response.status(429).json({ error: limit.configured ? "AI request limit reached. Try again later." : "AI rate limiting is not configured." });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return response.status(503).json({ error: "GEMINI_API_KEY is not configured." });
  lastRequestAt = Date.now();
  const controller = new AbortController(); const timeout = setTimeout(() => controller.abort(), 20_000);
  const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }), signal: controller.signal }).finally(() => clearTimeout(timeout));
  const data = await upstream.json() as { candidates?: { content?: { parts?: { text?: string }[] } }[]; error?: { message?: string } };
  if (!upstream.ok) return response.status(upstream.status).json({ error: data.error?.message || "Gemini request failed." });
  return response.status(200).json({ text: data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "" });
}
