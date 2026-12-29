import formidable from "formidable";
import { readFile } from "node:fs/promises";

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Method not allowed" }); }
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "ELEVENLABS_API_KEY is not configured in Vercel." });
  try {
    const form = formidable({ maxFileSize: 4 * 1024 * 1024, maxFiles: 1, allowEmptyFiles: false, minFileSize: 1024 });
    const [fields, files] = await form.parse(req);
    const consent = Array.isArray(fields.voiceConsent) ? fields.voiceConsent[0] : fields.voiceConsent;
    const name = (Array.isArray(fields.name) ? fields.name[0] : fields.name || "").trim();
    const audio = Array.isArray(files.audio) ? files.audio[0] : files.audio;
    if (consent !== "true") return res.status(400).json({ error: "Confirm that you own this voice or have explicit permission to clone it." });
    if (!name || name.length > 60) return res.status(400).json({ error: "Voice name is required (maximum 60 characters)." });
    if (!audio) return res.status(400).json({ error: "Choose an audio sample first." });
    if (!audio.mimetype || !audio.mimetype.startsWith("audio/")) return res.status(400).json({ error: "Please upload an audio file." });
    const bytes = await readFile(audio.filepath);
    const body = new FormData();
    body.append("name", name);
    body.append("description", "Voice clone created by the owner with consent for SH Recap narration.");
    body.append("files[]", new Blob([bytes], { type: audio.mimetype }), audio.originalFilename || "voice-sample");
    const response = await fetch("https://api.elevenlabs.io/v1/voices/add", {
      method: "POST",
      headers: { "xi-api-key": apiKey },
      body
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return res.status(response.status).json({ error: data.detail?.message || data.detail || data.message || "ElevenLabs voice cloning failed." });
    return res.status(200).json({ voiceId: data.voice_id, requiresVerification: Boolean(data.requires_verification), message: data.requires_verification ? "Voice clone created; ElevenLabs requires verification before it can be used." : "Voice clone created successfully." });
  } catch (error) {
    const status = error.httpCode && error.httpCode >= 400 && error.httpCode < 500 ? error.httpCode : 500;
    return res.status(status).json({ error: error.message || "Could not process the voice sample." });
  }
}
