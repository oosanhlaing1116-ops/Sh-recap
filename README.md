# SH Recap — MY AI MOVIE RECAP

A responsive recap studio with a Gemini-powered narration-drafting endpoint and ElevenLabs Burmese text-to-speech endpoint.

## Implemented

- Responsive setup page: source URL, duration calculator (20% target), 3:4 (1080 × 1440), language and visual-source settings.
- `POST /api/script`: turns a supplied story synopsis / authorized transcript into an original recap narration using Gemini.
- `POST /api/tts`: converts narration text into Burmese MP3 using an ElevenLabs voice ID.
- Consent-gated custom voice sample upload and clone creation through ElevenLabs Instant Voice Cloning API; the returned Voice ID is filled into the form.
- API keys stay server-side in Vercel environment variables.

## Deploy to Vercel

1. Import `oosanhlaing1116-ops/Sh-recap` into Vercel.
2. Add these Environment Variables in Vercel Project Settings → Environment Variables:
   - `GEMINI_API_KEY` — Google AI Studio API key.
   - `GEMINI_MODEL` — optional; defaults to `gemini-flash-latest`, and can be changed as model availability evolves.
   - `ELEVENLABS_API_KEY` — ElevenLabs API key.
   - `ELEVENLABS_VOICE_ID` — default voice ID from your ElevenLabs account.
3. Redeploy after adding the variables.

## Custom voice

Create an Instant or Professional Voice Clone in your ElevenLabs account using a voice sample you own or have explicit permission to use. Paste that voice's ID into the Custom Voice field in SH Recap. Do not clone another person's voice without their informed permission.

## Current workflow

1. Provide the source link for reference and paste a plot synopsis or an authorized transcript into the story field.
2. Select target duration. The app calculates 20% of the original runtime (60 minutes → 12 minutes).
3. Generate an original recap script with Gemini.
4. Edit the script if needed.
5. Generate and preview Burmese narration MP3 with ElevenLabs.

## Not yet implemented

- The app does **not** yet fetch, decode or analyze a movie merely from its URL. A URL alone is not enough; protected streaming links and DRM are not bypassed. A secure, authorized media-ingestion and video-analysis pipeline is still needed.
- The app does **not** yet generate original AI video scenes, automatically select licensed clips, align subtitles to audio, render a 3:4 MP4, or store/export a finished video.
- Long narration above 4,500 characters must currently be split into parts for TTS.
- `POST /api/jobs` is a validation/configuration scaffold, not a production rendering queue.

## Rights and privacy

Use only source footage you own or are licensed to use, and only voice samples with informed permission. Changing aspect ratio or shortening footage does not itself remove copyright obligations. No copyright scanner is included. Never put API secrets in frontend code or commit them to GitHub.
