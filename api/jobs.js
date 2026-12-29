export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const body = req.body || {};
  const { sourceUrl, sourceDurationMinutes, targetDurationMinutes, aspectRatio, width, height, language, voiceMode, visualMode, rightsConfirmed } = body;
  let parsed;
  try { parsed = new URL(sourceUrl); } catch { return res.status(400).json({ error: "Valid source video URL is required." }); }
  if (!["https:", "http:"].includes(parsed.protocol)) return res.status(400).json({ error: "Only HTTP(S) source URLs are supported." });
  if (!rightsConfirmed) return res.status(400).json({ error: "Please confirm you have permission to use this video and voice." });
  if (!Number.isFinite(sourceDurationMinutes) || sourceDurationMinutes < 1 || sourceDurationMinutes > 600) return res.status(400).json({ error: "Source duration must be between 1 and 600 minutes." });
  if (Math.abs(targetDurationMinutes - sourceDurationMinutes * 0.2) > 0.01) return res.status(400).json({ error: "Target duration must be 20% of the source duration." });
  if (aspectRatio !== "3:4" || width !== 1080 || height !== 1440) return res.status(400).json({ error: "Output must be 3:4 at 1080 × 1440." });
  if (!["my", "en"].includes(language) || !["myanmar_default", "custom"].includes(voiceMode) || !["licensed_and_ai", "ai_only"].includes(visualMode)) return res.status(400).json({ error: "Unsupported generation settings." });

  const missing = [];
  for (const key of ["GEMINI_API_KEY", "VOICE_PROVIDER_API_KEY", "VIDEO_PROVIDER_API_KEY", "STORAGE_BUCKET_URL", "STORAGE_ACCESS_KEY"]) {
    if (!process.env[key]) missing.push(key);
  }
  if (missing.length) {
    return res.status(503).json({
      error: "The SH Recap processing backend is not configured yet.",
      missingConfiguration: missing,
      message: "Your settings were validated, but no video job was started. Configure the server-side AI, voice, video-rendering and storage providers first."
    });
  }
  return res.status(501).json({
    error: "Provider adapters and the render queue have not been implemented yet.",
    message: "Configuration is present, but generation is not available until the provider adapters, secure source ingestion, job queue and FFmpeg render pipeline are connected."
  });
}
