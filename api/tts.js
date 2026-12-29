export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Method not allowed" }); }
  const { text, voiceId } = req.body || {};
  if (typeof text !== "string" || !text.trim()) return res.status(400).json({ error: "Narration text is required." });
  if (text.length > 4500) return res.status(413).json({ error: "Narration is longer than 4,500 characters. Split it into shorter parts for voice generation." });
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const selectedVoice = (typeof voiceId === "string" && /^[a-zA-Z0-9_-]{5,100}$/.test(voiceId) ? voiceId : process.env.ELEVENLABS_VOICE_ID);
  if (!apiKey || !selectedVoice) return res.status(503).json({ error: "Configure ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in Vercel Environment Variables, or provide your authorized ElevenLabs Voice ID." });
  try {
    const response = await fetch("https://api.elevenlabs.io/v1/text-to-speech/" + encodeURIComponent(selectedVoice) + "?output_format=mp3_44100_128", {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json", "Accept": "audio/mpeg" },
      body: JSON.stringify({ text: text.trim(), model_id: "eleven_v3", language_code: "my" })
    });
    if (!response.ok) {
      const detail = await response.text();
      return res.status(response.status).json({ error: "ElevenLabs TTS failed: " + detail.slice(0, 500) });
    }
    const audio = Buffer.from(await response.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", String(audio.length));
    res.setHeader("Content-Disposition", "attachment; filename=sh-recap-narration.mp3");
    return res.status(200).send(audio);
  } catch (error) {
    return res.status(502).json({ error: "Could not reach ElevenLabs: " + error.message });
  }
}
