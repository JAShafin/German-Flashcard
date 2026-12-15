const listenerStorageKey = "liveGermanListener.savedPhrases";
const listenerStartButton = document.getElementById("listener-start");
const listenerStopButton = document.getElementById("listener-stop");
const listenerStatus = document.getElementById("listener-status");
const listenerTranscript = document.getElementById("listener-transcript");
const listenerTranscriptEmpty = document.getElementById("listener-transcript-empty");
const listenerFinalText = document.getElementById("listener-final-text");
const listenerInterimText = document.getElementById("listener-interim-text");
const listenerLookupButton = document.getElementById("listener-lookup");
const listenerLookupResult = document.getElementById("listener-lookup-result");
const listenerSavedCount = document.getElementById("listener-saved-count");
const listenerSavedList = document.getElementById("listener-saved-list");
const listenerDownloadButton = document.getElementById("listener-download");
const listenerSection = document.getElementById("live-listener");
const listenerRecognitionConstructor = window.SpeechRecognition || window.webkitSpeechRecognition;
const listenerWorkerStorageKey = "liveGermanListener.workerUrl";
const listenerWorkerUrlInput = document.getElementById("listener-worker-url");

let listenerRecognition = null;
let listenerIsActive = false;
let listenerRecognitionStarted = false;
let listenerRestartTimer = null;
let listenerMediaStream = null;
let listenerAudioContext = null;
let listenerAudioResumePromise = null;
let listenerAudioSource = null;
let listenerAudioProcessor = null;
let listenerSilentGain = null;
let listenerSocket = null;
let listenerSocketReady = false;
let listenerReconnectTimer = null;
let listenerReconnectAttempts = 0;
let selectedListenerText = "";
let currentLookup = null;
let savedListenerPhrases = loadSavedListenerPhrases();

function loadSavedListenerPhrases() {
    try {
        const stored = localStorage.getItem(listenerStorageKey);
        const phrases = stored ? JSON.parse(stored) : [];
        if (!Array.isArray(phrases)) {
            throw new Error("Saved phrases data is not a list.");
        }
        return phrases.filter(phrase => phrase && typeof phrase.text === "string");
    } catch (error) {
        listenerStatus.textContent = `Could not load saved phrases: ${error.message}`;
        return [];
    }
}

function openLiveListener() {
    document.getElementById("deck-selection-home").style.display = "none";
    document.getElementById("goethe-sections-area").style.display = "none";
    document.getElementById("deck-groups-area").style.display = "none";
    listenerSection.style.display = "block";
    renderSavedListenerPhrases();
}

function closeLiveListener() {
    stopLiveListening();
    listenerSection.style.display = "none";
    document.getElementById("deck-selection-home").style.display = "block";
}

function setListenerActive(active) {
    listenerIsActive = active;
    listenerStartButton.disabled = active;
    listenerStopButton.disabled = !active;
}

function createBrowserRecognition() {
    if (!listenerRecognitionConstructor) {
        listenerStatus.textContent = "Live speech recognition is not supported in this browser. Try a supported version of Chrome or Safari.";
        return null;
    }

    const recognition = new listenerRecognitionConstructor();
    recognition.lang = "de-DE";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = event => {
        if (listenerRecognition !== recognition) return;
        let interim = "";
        for (let index = event.resultIndex; index < event.results.length; index++) {
            const result = event.results[index];
            const transcript = result[0].transcript;
            if (result.isFinal) {
                listenerFinalText.textContent += `${transcript} `;
            } else {
                interim += transcript;
            }
        }
        listenerInterimText.textContent = interim;
        listenerTranscriptEmpty.hidden = Boolean(listenerFinalText.textContent || interim);
        listenerTranscript.scrollTop = listenerTranscript.scrollHeight;
    };

    recognition.onerror = event => {
        if (listenerRecognition !== recognition) return;
        if (!listenerIsActive || event.error === "aborted") return;
        if (event.error === "no-speech") {
            listenerStatus.textContent = "Still listening — no speech detected yet.";
            return;
        }

        const messages = {
            "not-allowed": "Microphone permission was denied. Allow microphone access for this site and try again.",
            "service-not-allowed": "The browser speech-recognition service is unavailable.",
            "audio-capture": "No microphone could be accessed. Check your device's microphone settings.",
            "language-not-supported": "German speech recognition is not supported by this browser.",
            network: "The browser speech service could not connect. Check your connection and try again."
        };
        listenerStatus.textContent = messages[event.error] || `Speech recognition error: ${event.error}.`;
        setListenerActive(false);
    };

    recognition.onend = () => {
        if (listenerRecognition !== recognition) return;
        listenerRecognitionStarted = false;
        if (!listenerIsActive) return;
        listenerStatus.textContent = "Reconnecting to speech recognition…";
        listenerRestartTimer = window.setTimeout(() => {
            if (!listenerIsActive) return;
            try {
                recognition.start();
                listenerRecognitionStarted = true;
                listenerStatus.textContent = "Listening with browser speech recognition…";
            } catch (error) {
                listenerStatus.textContent = `Could not resume speech recognition: ${error.message}`;
                setListenerActive(false);
            }
        }, 300);
    };

    return recognition;
}

function startBrowserRecognition() {
    if (!listenerRecognitionConstructor) {
        listenerStatus.textContent = "Live speech recognition is not supported in this browser. Try a supported version of Chrome or Safari.";
        setListenerActive(false);
        return;
    }

    listenerRecognition = createBrowserRecognition();
    if (!listenerRecognition) return;

    try {
        listenerRecognition.start();
        listenerRecognitionStarted = true;
        listenerStatus.textContent = "Listening with browser speech recognition…";
    } catch (error) {
        setListenerActive(false);
        listenerStatus.textContent = `Could not start speech recognition: ${error.message}`;
    }
}

function getListenerWorkerEndpoint() {
    const value = listenerWorkerUrlInput.value.trim();
    if (!value) return "";

    try {
        const url = new URL(value);
        if (url.protocol !== "https:" && !(url.protocol === "http:" && url.hostname === "localhost")) {
            throw new Error("Use an HTTPS Worker URL.");
        }
        if (url.username || url.password || url.search || url.hash) {
            throw new Error("Enter only the Worker URL, without credentials or query parameters.");
        }
        if (url.pathname === "/" || url.pathname === "") {
            url.pathname = "/token";
        }
        return url.href;
    } catch (error) {
        throw new Error(`Invalid transcription Worker URL: ${error.message}`);
    }
}

function saveListenerWorkerUrl() {
    try {
        const endpoint = getListenerWorkerEndpoint();
        if (!endpoint) {
            localStorage.removeItem(listenerWorkerStorageKey);
            listenerStatus.textContent = "Worker URL cleared. The browser recognizer will be used.";
        } else {
            localStorage.setItem(listenerWorkerStorageKey, endpoint);
            listenerStatus.textContent = "Live transcription Worker URL saved on this device.";
        }
    } catch (error) {
        listenerStatus.textContent = error.message;
    }
}

async function startLiveListening() {
    if (listenerIsActive) return;

    let endpoint;
    try {
        endpoint = getListenerWorkerEndpoint();
    } catch (error) {
        listenerStatus.textContent = error.message;
        return;
    }

    setListenerActive(true);
    if (!endpoint) {
        listenerStatus.textContent = "No Worker URL is set; using browser speech recognition.";
        startBrowserRecognition();
        return;
    }

    listenerStatus.textContent = "Requesting microphone access…";
    try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error("Microphone access requires a supported browser on HTTPS.");
        }
        prepareGoogleAudioContext();
        listenerMediaStream = await navigator.mediaDevices.getUserMedia({
            audio: {
                channelCount: { ideal: 1 },
                echoCancellation: { ideal: false },
                noiseSuppression: { ideal: false },
                autoGainControl: { ideal: false }
            },
            video: false
        });
        await listenerAudioResumePromise;
        await listenerAudioContext.resume();
        listenerAudioResumePromise = null;
        await startGoogleAudioCapture();
        await connectGoogleLiveTranscription(endpoint);
    } catch (error) {
        stopLiveListening();
        listenerStatus.textContent = `Could not start live transcription: ${error.message}`;
    }
}

function prepareGoogleAudioContext() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
        throw new Error("This browser does not support live audio capture.");
    }
    listenerAudioContext = new AudioContextConstructor();
    listenerAudioResumePromise = listenerAudioContext.resume().catch(error => error);
}

async function startGoogleAudioCapture() {
    listenerAudioSource = listenerAudioContext.createMediaStreamSource(listenerMediaStream);
    listenerAudioProcessor = listenerAudioContext.createScriptProcessor(4096, 1, 1);
    listenerSilentGain = listenerAudioContext.createGain();
    listenerSilentGain.gain.value = 0;

    listenerAudioProcessor.onaudioprocess = event => {
        if (!listenerIsActive || !listenerSocketReady || !listenerSocket || listenerSocket.readyState !== WebSocket.OPEN) {
            return;
        }
        const samples = event.inputBuffer.getChannelData(0);
        const pcm = resampleToPcm16(samples, listenerAudioContext.sampleRate, 16_000);
        listenerSocket.send(JSON.stringify({
            realtimeInput: {
                audio: {
                    data: arrayBufferToBase64(pcm),
                    mimeType: "audio/pcm;rate=16000"
                }
            }
        }));
    };

    listenerAudioSource.connect(listenerAudioProcessor);
    listenerAudioProcessor.connect(listenerSilentGain);
    listenerSilentGain.connect(listenerAudioContext.destination);
}

function resampleToPcm16(samples, inputRate, outputRate) {
    const ratio = inputRate / outputRate;
    const outputLength = Math.floor(samples.length / ratio);
    const pcm = new Int16Array(outputLength);

    for (let outputIndex = 0; outputIndex < outputLength; outputIndex++) {
        const start = Math.floor(outputIndex * ratio);
        const end = Math.min(Math.floor((outputIndex + 1) * ratio), samples.length);
        let total = 0;
        for (let inputIndex = start; inputIndex < end; inputIndex++) {
            total += samples[inputIndex];
        }
        const sample = total / Math.max(1, end - start);
        const clamped = Math.max(-1, Math.min(1, sample));
        pcm[outputIndex] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
    }
    return pcm.buffer;
}

function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let index = 0; index < bytes.length; index += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
    }
    return btoa(binary);
}

async function connectGoogleLiveTranscription(endpoint) {
    if (!listenerIsActive) return;
    listenerSocketReady = false;
    listenerStatus.textContent = listenerReconnectAttempts
        ? "Reconnecting to live transcription…"
        : "Connecting to live transcription…";

    const tokenResponse = await fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json" }
    });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok) {
        throw new Error(tokenData.error || `Transcription Worker returned HTTP ${tokenResponse.status}.`);
    }
    if (!tokenData.token) {
        throw new Error("The transcription Worker did not return a session token.");
    }

    const socketUrl = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained";
    const socket = new WebSocket(`${socketUrl}?access_token=${encodeURIComponent(tokenData.token)}`);
    listenerSocket = socket;

    socket.onopen = () => {
        if (listenerSocket !== socket || !listenerIsActive) return;
        socket.send(JSON.stringify({
            setup: {
                model: "models/gemini-transcribe-live-1",
                generationConfig: { responseModalities: ["TEXT"] },
                inputAudioTranscription: {
                    languageCodes: ["de-DE"],
                    mode: "VERBATIM"
                }
            }
        }));
    };

    socket.onmessage = async event => {
        if (listenerSocket !== socket) return;
        let message;
        try {
            const raw = typeof event.data === "string" ? event.data : await event.data.text();
            message = JSON.parse(raw);
        } catch (error) {
            listenerStatus.textContent = `Could not read transcription response: ${error.message}`;
            return;
        }

        if (message.setupComplete) {
            listenerSocketReady = true;
            listenerReconnectAttempts = 0;
            listenerStatus.textContent = "Listening through the microphone…";
            return;
        }

        if (message.error) {
            listenerStatus.textContent = `Transcription service error: ${message.error.message || "Unknown error"}.`;
            socket.close();
            return;
        }

        if (message.goAway) {
            listenerStatus.textContent = "Refreshing the live transcription session…";
            socket.close(1000, "Google requested a new session");
            return;
        }

        const content = message.serverContent;
        if (!content) return;
        if (content.interimInputTranscription) {
            listenerInterimText.textContent = content.interimInputTranscription.text || "";
            listenerTranscriptEmpty.hidden = Boolean(listenerFinalText.textContent || listenerInterimText.textContent);
            listenerTranscript.scrollTop = listenerTranscript.scrollHeight;
        }
        if (content.inputTranscription) {
            const transcript = content.inputTranscription.text || "";
            if (transcript) listenerFinalText.textContent += `${transcript} `;
            listenerInterimText.textContent = "";
            listenerTranscriptEmpty.hidden = Boolean(listenerFinalText.textContent);
            listenerTranscript.scrollTop = listenerTranscript.scrollHeight;
        }
    };

    socket.onerror = () => {
        if (listenerSocket === socket && listenerIsActive) {
            listenerStatus.textContent = "Live transcription connection failed.";
        }
    };

    socket.onclose = () => {
        if (listenerSocket !== socket || !listenerIsActive) return;
        listenerSocket = null;
        listenerSocketReady = false;
        scheduleGoogleReconnect(endpoint);
    };
}

function scheduleGoogleReconnect(endpoint, error) {
    if (!listenerIsActive) return;
    listenerReconnectAttempts++;
    if (listenerReconnectAttempts > 6) {
        stopLiveListening();
        listenerStatus.textContent = error
            ? `Live transcription stopped after repeated errors: ${error.message}`
            : "Live transcription disconnected repeatedly. Check your connection and Worker setup, then start again.";
        return;
    }

    const delay = Math.min(1000 * (2 ** (listenerReconnectAttempts - 1)), 15_000);
    listenerStatus.textContent = error
        ? `Reconnect failed: ${error.message}. Trying again…`
        : "Reconnecting to live transcription…";
    listenerReconnectTimer = window.setTimeout(() => {
        connectGoogleLiveTranscription(endpoint).catch(reconnectError => {
            scheduleGoogleReconnect(endpoint, reconnectError);
        });
    }, delay);
}

function stopLiveListening() {
    setListenerActive(false);
    window.clearTimeout(listenerRestartTimer);
    window.clearTimeout(listenerReconnectTimer);
    if (listenerRecognition && listenerRecognitionStarted) {
        listenerRecognition.stop();
        listenerRecognitionStarted = false;
    }
    if (listenerRecognition) {
        listenerRecognition = null;
    }
    if (listenerSocket) {
        if (listenerSocket.readyState === WebSocket.OPEN) {
            listenerSocket.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }));
        }
        listenerSocket.close(1000, "Listener stopped");
        listenerSocket = null;
    }
    listenerSocketReady = false;
    listenerReconnectAttempts = 0;
    if (listenerAudioProcessor) {
        listenerAudioProcessor.disconnect();
        listenerAudioProcessor.onaudioprocess = null;
        listenerAudioProcessor = null;
    }
    if (listenerAudioSource) {
        listenerAudioSource.disconnect();
        listenerAudioSource = null;
    }
    if (listenerSilentGain) {
        listenerSilentGain.disconnect();
        listenerSilentGain = null;
    }
    if (listenerMediaStream) {
        listenerMediaStream.getTracks().forEach(track => track.stop());
        listenerMediaStream = null;
    }
    if (listenerAudioContext) {
        listenerAudioContext.close().catch(error => console.warn("Could not close audio context:", error));
        listenerAudioContext = null;
    }
    listenerAudioResumePromise = null;
    if (listenerStatus) listenerStatus.textContent = "Not listening";
}

document.addEventListener("selectionchange", () => {
    const selection = window.getSelection();
    if (!selection || !selection.toString().trim()) return;
    const anchorNode = selection.anchorNode;
    if (anchorNode && listenerTranscript.contains(anchorNode.nodeType === Node.ELEMENT_NODE ? anchorNode : anchorNode.parentElement)) {
        selectedListenerText = selection.toString().trim();
        listenerLookupButton.disabled = false;
    }
});

async function lookupSelectedText() {
    const text = selectedListenerText.trim();
    if (!text) {
        listenerStatus.textContent = "Select a word or passage in the transcript first.";
        return;
    }

    listenerLookupResult.replaceChildren();
    const loading = document.createElement("p");
    loading.textContent = `Looking up “${text}”…`;
    listenerLookupResult.appendChild(loading);
    listenerStatus.textContent = "Looking up selected text…";
    listenerLookupButton.disabled = true;

    try {
        const translation = await getGermanTranslation(text);
        let partOfSpeech = "";
        let partOfSpeechError = "";
        if (!/\s/.test(text)) {
            try {
                partOfSpeech = await getGermanPartOfSpeech(text);
            } catch (error) {
                partOfSpeechError = `Part-of-speech lookup failed: ${error.message}`;
            }
        }

        currentLookup = { text, translation, partOfSpeech };
        renderListenerLookup(currentLookup, partOfSpeechError);
        listenerStatus.textContent = partOfSpeechError || "Lookup complete.";
    } catch (error) {
        listenerLookupResult.replaceChildren();
        const message = document.createElement("p");
        message.textContent = `Meaning lookup failed: ${error.message}`;
        listenerLookupResult.appendChild(message);
        listenerStatus.textContent = `Meaning lookup failed: ${error.message}`;
    } finally {
        listenerLookupButton.disabled = false;
    }
}

async function getGermanTranslation(text) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=de|en`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Translation service returned HTTP ${response.status}.`);
    const data = await response.json();
    if (data.responseStatus !== 200 || !data.responseData || !data.responseData.translatedText) {
        throw new Error(data.responseDetails || "No translation was returned.");
    }
    return data.responseData.translatedText;
}

async function getGermanPartOfSpeech(word) {
    const url = `https://de.wiktionary.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&origin=*&titles=${encodeURIComponent(word)}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Wiktionary returned HTTP ${response.status}.`);
    const data = await response.json();
    const page = Object.values(data.query.pages)[0];
    const extract = page && page.extract;
    if (!extract || page.missing !== undefined) return "";
    const match = extract.match(/Wortart:\s*([^\r\n]+)/i);
    return match ? match[1].trim() : "";
}

function renderListenerLookup(lookup, partOfSpeechError = "") {
    listenerLookupResult.replaceChildren();
    const heading = document.createElement("h4");
    heading.textContent = lookup.text;
    const meaning = document.createElement("p");
    meaning.textContent = `Meaning: ${lookup.translation}`;
    listenerLookupResult.append(heading, meaning);

    if (lookup.partOfSpeech) {
        const partOfSpeech = document.createElement("p");
        partOfSpeech.textContent = `Part of speech: ${lookup.partOfSpeech}`;
        listenerLookupResult.appendChild(partOfSpeech);
    } else if (/\s/.test(lookup.text)) {
        const note = document.createElement("p");
        note.textContent = "Part of speech is shown for single words, not phrases or sentences.";
        listenerLookupResult.appendChild(note);
    } else {
        const note = document.createElement("p");
        note.textContent = partOfSpeechError || "Part of speech was not found in German Wiktionary.";
        listenerLookupResult.appendChild(note);
    }

    const actions = document.createElement("div");
    const speakButton = document.createElement("button");
    speakButton.type = "button";
    speakButton.textContent = "🔊 Pronounce German";
    speakButton.addEventListener("click", () => speakListenerGerman(lookup.text));
    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.textContent = "Save phrase";
    saveButton.addEventListener("click", () => saveListenerPhrase(lookup));
    actions.append(speakButton, saveButton);
    listenerLookupResult.appendChild(actions);
}

function speakListenerGerman(text) {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
        listenerStatus.textContent = "Speech playback is not supported in this browser.";
        return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "de-DE";
    window.speechSynthesis.speak(utterance);
}

function saveListenerPhrase(lookup) {
    const existing = savedListenerPhrases.some(phrase =>
        phrase.text.toLowerCase() === lookup.text.toLowerCase()
        && phrase.translation === lookup.translation
    );
    if (existing) {
        listenerStatus.textContent = "That phrase is already in your saved list.";
        return;
    }

    const phrase = {
        text: lookup.text,
        translation: lookup.translation,
        partOfSpeech: lookup.partOfSpeech,
        savedAt: new Date().toISOString()
    };
    savedListenerPhrases.unshift(phrase);
    try {
        localStorage.setItem(listenerStorageKey, JSON.stringify(savedListenerPhrases));
    } catch (error) {
        savedListenerPhrases.shift();
        listenerStatus.textContent = `Could not save this phrase: ${error.message}`;
        return;
    }
    renderSavedListenerPhrases();
    listenerStatus.textContent = "Phrase saved on this device.";
}

function removeSavedListenerPhrase(index) {
    const [removed] = savedListenerPhrases.splice(index, 1);
    try {
        localStorage.setItem(listenerStorageKey, JSON.stringify(savedListenerPhrases));
    } catch (error) {
        savedListenerPhrases.splice(index, 0, removed);
        listenerStatus.textContent = `Could not remove this phrase: ${error.message}`;
        return;
    }
    renderSavedListenerPhrases();
    listenerStatus.textContent = "Phrase removed.";
}

function renderSavedListenerPhrases() {
    listenerSavedList.replaceChildren();
    listenerSavedCount.textContent = `(${savedListenerPhrases.length})`;
    listenerDownloadButton.disabled = savedListenerPhrases.length === 0;

    if (savedListenerPhrases.length === 0) {
        const empty = document.createElement("p");
        empty.className = "listener-saved-empty";
        empty.textContent = "Phrases you save will appear here.";
        listenerSavedList.appendChild(empty);
        return;
    }

    savedListenerPhrases.forEach((phrase, index) => {
        const item = document.createElement("article");
        item.className = "listener-saved-item";
        const text = document.createElement("p");
        text.textContent = phrase.text;
        const translation = document.createElement("p");
        translation.textContent = `Meaning: ${phrase.translation || "Not available"}`;
        item.append(text, translation);
        if (phrase.partOfSpeech) {
            const partOfSpeech = document.createElement("p");
            partOfSpeech.textContent = `Part of speech: ${phrase.partOfSpeech}`;
            item.appendChild(partOfSpeech);
        }
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove";
        removeButton.addEventListener("click", () => removeSavedListenerPhrase(index));
        item.appendChild(removeButton);
        listenerSavedList.appendChild(item);
    });
}

function downloadSavedPhrases() {
    if (savedListenerPhrases.length === 0) return;
    const columns = ["German", "English meaning", "Part of speech", "Saved at"];
    const rows = savedListenerPhrases.map(phrase => [
        phrase.text,
        phrase.translation || "",
        phrase.partOfSpeech || "",
        phrase.savedAt || ""
    ]);
    const csv = [columns, ...rows]
        .map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(","))
        .join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "saved-german-phrases.csv";
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.getElementById("tab-grammar").addEventListener("click", closeLiveListener);
window.addEventListener("pagehide", stopLiveListening);

try {
    const savedWorkerUrl = localStorage.getItem(listenerWorkerStorageKey);
    if (savedWorkerUrl) listenerWorkerUrlInput.value = savedWorkerUrl.replace(/\/token\/?$/, "");
} catch (error) {
    listenerStatus.textContent = `Could not load transcription Worker URL: ${error.message}`;
}

renderSavedListenerPhrases();
