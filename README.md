# SH Recap — MY AI MOVIE RECAP

A responsive 3:4 movie-recap studio frontend with a Vercel serverless API validation scaffold.

## Current state

- Responsive recap setup page.
- Source URL, original duration and 20% target-duration calculation.
- 3:4 output settings (1080 × 1440).
- Myanmar narration / custom voice selection UI.
- Licensed footage + original AI visuals / AI-only visual mode.
- Rights confirmation.
- `POST /api/jobs` validates request settings and reports missing server configuration.
- **Actual video generation is not implemented yet.** The API intentionally does not claim to create jobs or render videos.

## Deploy

1. Import this repository into Vercel.
2. Deploy the project (the root `index.html` is the frontend).
3. Add provider credentials as Vercel Environment Variables only; never put secrets in browser code:
   - `GEMINI_API_KEY` — script/story analysis and narration drafting.
   - `VOICE_PROVIDER_API_KEY` — authorized Myanmar TTS / custom voice provider.
   - `VIDEO_PROVIDER_API_KEY` — original AI visual generation, if used.
   - `STORAGE_BUCKET_URL` and `STORAGE_ACCESS_KEY` — private object storage.
4. Implement and test provider adapters, secure source ingestion, a durable job queue, subtitle timing and FFmpeg rendering before enabling production generation.

## Planned processing pipeline

1. Validate an authorized, directly accessible source asset. Protected streaming services and DRM must not be bypassed.
2. Analyze the source and draft a transformative Myanmar-language recap with commentary and explanation.
3. Use only licensed source clips and/or newly generated original visuals.
4. Generate narration with a default Myanmar voice or a custom voice created with the speaker's informed permission.
5. Align subtitles, render 1080 × 1440 (3:4), and export MP4.
6. Aim for 20% of the source runtime (e.g. 60 minutes → 12 minutes); actual duration may vary slightly to preserve coherent storytelling.

## Important

Changing aspect ratio, shortening a film, or adding narration does not itself make copyrighted material lawful. Users must have rights to source footage and voice samples. No copyright scanner is included.
