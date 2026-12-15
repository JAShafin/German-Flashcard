# Deployment Guide

## GitHub Pages

This is a static website and is deployed through GitHub Pages. No Firebase
hosting configuration or backend is required to serve the flashcards.

To enable or update deployment:

1. Open the repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Select the `main` branch and the `/ (root)` folder.
5. Save the settings.

GitHub Pages will publish `index.html` and the JavaScript data files from the
repository root.

## Gemini API key

The optional AI conversation feature uses a Gemini API key entered in the
website settings. The key is stored in the browser's `localStorage` and sent
directly from the browser to Google's Gemini API.

## Live German transcription

The Live German Listener uses Google's Gemini Live transcription API. Keep the
Google API key in a Cloudflare Worker secret; never put it in `live-listener.js`
or a browser setting.

1. In Cloudflare, create a Worker and paste in `live-listener-worker.js`.
2. Add the Worker secret `GEMINI_API_KEY` with a key from Google AI Studio.
3. Add the Worker variable `ALLOWED_ORIGIN` with the website origin, for example
   `https://jashafin.github.io`.
4. Deploy the Worker and copy its `workers.dev` URL.
5. In the website's Live German Listener, open **Connect live transcription**,
   enter the Worker URL, and save it on that device.

The Worker issues single-use, short-lived Gemini Live tokens and allows only the
configured website origin. It also applies a best-effort per-IP request limit.
Google's Gemini free tier has model-specific quotas and terms; check the current
Google AI Studio project limits before long listening sessions.
Google's current free-tier terms state that submitted content may be used to
improve its products; review the [Gemini API terms](https://ai.google.dev/gemini-api/terms)
before sending show audio.
For a public site, add a Cloudflare rate-limiting rule for `POST /token` as well;
the Worker’s in-memory limit is only a best-effort safeguard.

On an iPhone, a website cannot read audio directly from another app. For the
microphone to hear Disney+, play it through the iPhone speaker and keep the
listener page active while Disney+ plays in Picture in Picture. Headphones
cannot be transcribed through the microphone. iOS may still pause background
audio capture, so same-phone playback depends on iOS and Disney+ behavior.

## Discord presence

GitHub Pages cannot securely store a Discord webhook URL or provide a
server-side real-time presence service. Do not add a webhook secret to the
frontend. The current direct-webhook implementation sends a Discord message
when a user starts, every five minutes while the page is open, and when the
page is closed when the browser permits it. This is only a best-effort
presence signal: browser shutdowns, network loss, and blocked requests can
prevent the final offline message.

Because the webhook is necessarily visible in the frontend, anyone can
inspect it and send messages to that Discord channel. Rotate the webhook and
move to a private serverless relay, such as a Cloudflare Worker, if the
website becomes public or the webhook is abused.
