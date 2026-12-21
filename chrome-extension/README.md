# German Caption Companion

This Chrome extension captures audio from an active Disney+ tab and displays
live German transcription over the video. It has no word lookup, pronunciation,
or saved-word features.

## Load or update the unpacked extension

1. In desktop Chrome, open `chrome://extensions`.
2. If the extension is already installed, click its **Reload** icon. Otherwise,
   enable **Developer mode**, click **Load unpacked**, and select this folder.
3. Keep the `chrome-extension` folder in place.

## Set up and use

1. Open the extension's **Details** page and choose **Extension options**.
2. Paste a Gemini API key and save it. The key stays in this Chrome profile and
   is sent to Google only when captions start.
3. Open the Disney+ tab playing the German video. Do not start from
   `chrome://extensions` or another Chrome settings page; Chrome cannot capture
   audio from its internal pages.
4. Click the extension's toolbar icon once to start captions over the video.
   Click it again to stop.

Installing or reloading the extension does not use Gemini quota. Live
transcription does use the Google API while it is running; audio is sent to
Google for transcription. Recognition may arrive in short phrases rather than
perfectly synchronized single words, and Disney+ protected playback may limit
capture.
