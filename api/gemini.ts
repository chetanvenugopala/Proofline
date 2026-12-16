let lastRequestAt = 0;
declare const process: { env: Record<string, string | undefined> };

export default async function handler(request: { method?: string; body?: { prompt?: string } }, response: { status: (code: number) => { json: (body: unknown) => void }; setHeader: (name: string, value: string) => void }) {
  response.setHeader("Cache-Control", "no-store");
  if (request.method !== "POST") return response.status(405).json({ error: "Method not allowed" });
  const prompt = request.body?.prompt?.trim();
  if (!prompt || prompt.length > 12000) return response.status(400).json({ error: "Prompt is required and must be under 12,000 characters." });
  if (Date.now() - lastRequestAt < 4000) return response.status(429).json({ error: "Please wait a few seconds before trying again." });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return response.status(503).json({ error: "GEMINI_API_KEY is not configured." });
  lastRequestAt = Date.now();
  const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) });
  const data = await upstream.json() as { candidates?: { content?: { parts?: { text?: string }[] } }[]; error?: { message?: string } };
  if (!upstream.ok) return response.status(upstream.status).json({ error: data.error?.message || "Gemini request failed." });
  return response.status(200).json({ text: data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "" });
}
