import { handleUpload } from "@vercel/blob/client";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(503).json({ error: "Vercel Blob is not configured. Create a Blob store and connect BLOB_READ_WRITE_TOKEN in Vercel." });
  }
  try {
    const body = typeof req.json === "function" ? await req.json() : req.body;
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload, multipart) => {
        if (!/\.(mp4|mov|webm|m4v)$/i.test(pathname)) {
          throw new Error("Only MP4, MOV, WebM and M4V video files are allowed.");
        }
        return {
          allowedContentTypes: ["video/mp4", "video/quicktime", "video/webm", "video/x-m4v"],
          maximumSizeInBytes: 1024 * 1024 * 1024,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ app: "sh-recap", purpose: "video-upload" })
        };
      },
      onUploadCompleted: async ({ blob }) => {
        console.log("SH Recap video uploaded:", blob.pathname, blob.size);
      }
    });
    return res.status(200).json(result);
  } catch (error) {
    console.error("SH Recap upload error:", error);
    return res.status(400).json({ error: error.message || "Video upload failed" });
  }
}
