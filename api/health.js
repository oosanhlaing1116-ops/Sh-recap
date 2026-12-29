export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const checks = {
    movieSearch: Boolean(process.env.TMDB_API_READ_ACCESS_TOKEN || process.env.TMDB_BEARER_TOKEN),
    aiScript: Boolean(process.env.GEMINI_API_KEY),
    voice: Boolean(process.env.ELEVENLABS_API_KEY),
    videoRendering: false,
    videoUpload: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    linkAnalysis: "metadata-only"
  };
  return res.status(200).json({
    ok: true,
    checks,
    messages: {
      movieSearch: checks.movieSearch ? "TMDB key configured" : "TMDB API token missing",
      aiScript: checks.aiScript ? "Gemini key configured" : "GEMINI_API_KEY missing",
      voice: checks.voice ? "ElevenLabs key configured" : "ELEVENLABS_API_KEY missing",
      videoRendering: "MP4 rendering backend is not implemented yet",
      videoUpload: process.env.BLOB_READ_WRITE_TOKEN ? "Vercel Blob storage is configured" : "Create a Vercel Blob store and connect BLOB_READ_WRITE_TOKEN",
      linkAnalysis: "YouTube/Vimeo metadata only; video content is not analyzed"
    }
  });
}
