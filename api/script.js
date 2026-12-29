export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Method not allowed" }); }
  const { storyText, targetDurationMinutes = 12, language = "my", notes = "" } = req.body || {};
  if (typeof storyText !== "string" || storyText.trim().length < 80) return res.status(400).json({ error: "ဇာတ်လမ်းအကြောင်းအရာ သို့မဟုတ် transcript အနည်းဆုံး စာလုံး ၈၀ ထည့်ပါ။ Link တစ်ခုတည်းကနေ ရုပ်ရှင်ကို အလိုအလျောက်ဖတ်ရှုနိုင်ခြင်း မရှိသေးပါ။" });
  if (storyText.length > 30000) return res.status(413).json({ error: "Source text is too long. Please split it into smaller parts." });
  if (!Number.isFinite(targetDurationMinutes) || targetDurationMinutes < 1 || targetDurationMinutes > 120) return res.status(400).json({ error: "Invalid target duration." });
  if (!["my", "en"].includes(language)) return res.status(400).json({ error: "Unsupported language." });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: "GEMINI_API_KEY is not configured in Vercel Environment Variables." });
  const lang = language === "my" ? "natural spoken Burmese (Myanmar language)" : "natural spoken English";
  const prompt = [
    "You are a professional film recap writer. Create an original, transformative recap with meaningful commentary and explanation. Do not reproduce dialogue or long passages from the source.",
    "Write in " + lang + ".",
    "Target spoken duration: approximately " + targetDurationMinutes + " minutes. Make the narration coherent and detailed enough for that duration.",
    "Use fresh wording, explain character motivations and cause/effect, and avoid inventing facts not present in the supplied source material.",
    "Return ONLY the narration script, with natural paragraph breaks. Do not include markdown headings, scene directions, timestamps, or quotation marks.",
    notes ? "Creator notes: " + notes : "",
    "SOURCE STORY / TRANSCRIPT:\\n" + storyText.trim()
  ].filter(Boolean).join("\\n\\n");
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + (process.env.GEMINI_MODEL || "gemini-3.8-flash") + ":generateContent?key=" + encodeURIComponent(key), {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.7, maxOutputTokens: 12000 } })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || "Gemini request failed." });
    const narration = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("\\n").trim();
    if (!narration) return res.status(502).json({ error: "Gemini returned an empty script." });
    return res.status(200).json({ narration, language, targetDurationMinutes, characters: narration.length });
  } catch (error) {
    return res.status(502).json({ error: "Could not reach Gemini: " + error.message });
  }
}
