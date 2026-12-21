const TOKEN_URL = "https://generativelanguage.googleapis.com/v1beta/auth_tokens";
const LIVE_SOCKET_URL = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained";
const TRANSCRIPTION_SETUP = {
    model: "models/gemini-transcribe-live-1",
    generationConfig: { responseModalities: ["TEXT"] },
    inputAudioTranscription: {
        languageCodes: ["de-DE"],
        mode: "VERBATIM"
    }
};

let isListening = false;
let socketReady = false;
let listenerSocket = null;
let mediaStream = null;
let audioContext = null;
let audioSource = null;
let audioProcessor = null;
let silentGain = null;
let captureGeneration = 0;
let capturedTabId = null;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.target !== "offscreen") return false;

    if (message.type === "start-capture") {
        startCapture(message.streamId, message.geminiApiKey, message.tabId)
            .then(() => sendResponse({ ok: true }))
            .catch(error => {
                reportStatus(`Could not start captions: ${error.message}`);
                stopCapture(false);
                sendResponse({ ok: false, error: error.message });
            });
        return true;
    }

    if (message.type === "stop-capture") {
        stopCapture();
        sendResponse({ ok: true });
        return false;
    }

    return false;
});

async function startCapture(streamId, apiKey, tabId) {
    if (isListening) {
        throw new Error("Transcription is already running.");
    }
    if (!streamId || !apiKey || typeof tabId !== "number") {
        throw new Error("The audio stream, API key, or video tab is missing.");
    }

    const generation = ++captureGeneration;
    capturedTabId = tabId;
    isListening = true;
    reportStatus("Starting captions…");

    const acquiredStream = await navigator.mediaDevices.getUserMedia({
        audio: {
            mandatory: {
                chromeMediaSource: "tab",
                chromeMediaSourceId: streamId
            }
        },
        video: false
    });
    if (!isCurrentGeneration(generation)) {
        acquiredStream.getTracks().forEach(track => track.stop());
        throw new Error("Listening was stopped.");
    }

    mediaStream = acquiredStream;
    await connectAudioGraph(generation);
    await connectLiveTranscription(apiKey, generation);
}

async function connectAudioGraph(generation) {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
        throw new Error("This Chrome version does not support audio processing.");
    }

    audioContext = new AudioContextConstructor();
    await audioContext.resume();
    if (!isCurrentGeneration(generation)) {
        throw new Error("Listening was stopped.");
    }
    audioSource = audioContext.createMediaStreamSource(mediaStream);

    // Keep the tab audible while a separate branch feeds audio to transcription.
    audioSource.connect(audioContext.destination);
    audioProcessor = audioContext.createScriptProcessor(4096, 1, 1);
    silentGain = audioContext.createGain();
    silentGain.gain.value = 0;
    audioSource.connect(audioProcessor);
    audioProcessor.connect(silentGain);
    silentGain.connect(audioContext.destination);

    audioProcessor.onaudioprocess = event => {
        if (!isListening || !socketReady || !listenerSocket || listenerSocket.readyState !== WebSocket.OPEN) {
            return;
        }

        const pcm = resampleToPcm16(event.inputBuffer.getChannelData(0), audioContext.sampleRate, 16_000);
        listenerSocket.send(JSON.stringify({
            realtimeInput: {
                audio: {
                    data: arrayBufferToBase64(pcm),
                    mimeType: "audio/pcm;rate=16000"
                }
            }
        }));
    };

    reportStatus("Connecting to live transcription…");
}

async function connectLiveTranscription(apiKey, generation) {
    const tokenResponse = await fetch(TOKEN_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
            uses: 1,
            expireTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
            newSessionExpireTime: new Date(Date.now() + 60 * 1000).toISOString(),
            bidiGenerateContentSetup: TRANSCRIPTION_SETUP
        })
    });

    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok) {
        const detail = tokenData.error && tokenData.error.message
            ? tokenData.error.message
            : `Google returned HTTP ${tokenResponse.status}.`;
        throw new Error(detail);
    }
    if (typeof tokenData.name !== "string" || !tokenData.name) {
        throw new Error("Google did not return a live session token.");
    }
    if (!isCurrentGeneration(generation)) {
        throw new Error("Listening was stopped.");
    }

    const socket = new WebSocket(`${LIVE_SOCKET_URL}?access_token=${encodeURIComponent(tokenData.name)}`);
    listenerSocket = socket;

    await new Promise((resolve, reject) => {
        let isSettled = false;
        const timeoutId = window.setTimeout(() => {
            if (isSettled) return;
            isSettled = true;
            reject(new Error("Timed out connecting to Google's transcription service."));
            socket.close();
        }, 20_000);

        socket.onopen = () => {
            if (!isCurrentGeneration(generation)) {
                socket.close(1000, "Listener stopped");
                return;
            }
            socket.send(JSON.stringify({ setup: TRANSCRIPTION_SETUP }));
        };

        socket.onmessage = event => {
            if (!isCurrentGeneration(generation)) return;
            let message;
            try {
                message = JSON.parse(event.data);
            } catch (error) {
                reportStatus(`Could not read transcription response: ${error.message}`);
                return;
            }

            if (message.setupComplete) {
                if (isSettled) return;
                isSettled = true;
                window.clearTimeout(timeoutId);
                socketReady = true;
                reportStatus("Listening to audio from this tab.");
                resolve();
                return;
            }

            if (message.error) {
                const detail = message.error.message || "Google reported a transcription error.";
                reportStatus(`Transcription error: ${detail}`);
                if (!isSettled) {
                    isSettled = true;
                    window.clearTimeout(timeoutId);
                    reject(new Error(detail));
                }
                return;
            }

            const content = message.serverContent;
            if (!content) return;
            if (content.interimInputTranscription) {
                reportTranscript("interim", content.interimInputTranscription.text || "");
            }
            if (content.inputTranscription) {
                const text = content.inputTranscription.text || "";
                reportTranscript("final", text);
            }
        };

        socket.onerror = () => {
            if (!isSettled) {
                isSettled = true;
                window.clearTimeout(timeoutId);
                reject(new Error("The WebSocket connection to Google failed."));
            }
        };

        socket.onclose = event => {
            window.clearTimeout(timeoutId);
            if (!isSettled) {
                isSettled = true;
                reject(new Error(isCurrentGeneration(generation)
                    ? "The transcription connection closed before setup completed."
                    : "Listening was stopped."));
            }
            socketReady = false;
            if (isListening && isCurrentGeneration(generation) && event.code !== 1000) {
                const disconnectedTabId = capturedTabId;
                stopCapture(false);
                reportStatus("Transcription disconnected. Click the extension icon to start again.", disconnectedTabId);
            }
        };
    });
}

function stopCapture(reportStopped = true) {
    const stoppedTabId = capturedTabId;
    captureGeneration += 1;
    isListening = false;
    socketReady = false;

    if (listenerSocket) {
        const socket = listenerSocket;
        listenerSocket = null;
        if (socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }));
        }
        socket.close(1000, "Listener stopped");
    }

    if (audioProcessor) {
        audioProcessor.disconnect();
        audioProcessor.onaudioprocess = null;
        audioProcessor = null;
    }
    if (audioSource) {
        audioSource.disconnect();
        audioSource = null;
    }
    if (silentGain) {
        silentGain.disconnect();
        silentGain = null;
    }
    if (audioContext) {
        audioContext.close().catch(error => console.error("Could not close the audio context:", error));
        audioContext = null;
    }
    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        mediaStream = null;
    }

    capturedTabId = null;
    if (reportStopped && typeof stoppedTabId === "number") {
        reportStatus("Captions stopped.", stoppedTabId);
    }
}

function resampleToPcm16(samples, inputRate, outputRate) {
    const outputLength = Math.floor(samples.length * outputRate / inputRate);
    const output = new Int16Array(outputLength);
    const step = inputRate / outputRate;

    for (let index = 0; index < outputLength; index += 1) {
        const position = index * step;
        const leftIndex = Math.floor(position);
        const rightIndex = Math.min(leftIndex + 1, samples.length - 1);
        const fraction = position - leftIndex;
        const sample = samples[leftIndex] * (1 - fraction) + samples[rightIndex] * fraction;
        const clamped = Math.max(-1, Math.min(1, sample));
        output[index] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
    }

    return output.buffer;
}

function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    const chunkSize = 0x8000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
    }
    return btoa(binary);
}

function reportStatus(text, tabId = capturedTabId) {
    if (typeof tabId !== "number") return;
    chrome.runtime.sendMessage({
        target: "background",
        type: "capture-status",
        tabId,
        text
    }).catch(error => console.error("Could not send caption status:", error));
}

function reportTranscript(kind, text) {
    if (typeof capturedTabId !== "number") return;
    chrome.runtime.sendMessage({
        target: "background",
        type: "caption",
        tabId: capturedTabId,
        kind,
        text
    }).catch(error => console.error("Could not send caption text:", error));
}

function isCurrentGeneration(generation) {
    return isListening && captureGeneration === generation;
}
