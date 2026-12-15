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

let listenerRecognition = null;
let listenerIsActive = false;
let listenerRecognitionStarted = false;
let listenerRestartTimer = null;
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

function createListenerRecognition() {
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
                listenerStatus.textContent = "Listening in German…";
            } catch (error) {
                listenerStatus.textContent = `Could not resume speech recognition: ${error.message}`;
                setListenerActive(false);
            }
        }, 300);
    };

    return recognition;
}

function startLiveListening() {
    if (listenerIsActive) return;
    if (!listenerRecognitionConstructor) {
        listenerStatus.textContent = "Live speech recognition is not supported in this browser. Try a supported version of Chrome or Safari.";
        return;
    }

    listenerRecognition = createListenerRecognition();
    if (!listenerRecognition) return;

    setListenerActive(true);
    listenerStatus.textContent = "Requesting microphone access…";
    try {
        listenerRecognition.start();
        listenerRecognitionStarted = true;
        listenerStatus.textContent = "Listening in German…";
    } catch (error) {
        setListenerActive(false);
        listenerStatus.textContent = `Could not start speech recognition: ${error.message}`;
    }
}

function stopLiveListening() {
    setListenerActive(false);
    window.clearTimeout(listenerRestartTimer);
    if (listenerRecognition && listenerRecognitionStarted) {
        listenerRecognition.stop();
        listenerRecognitionStarted = false;
    }
    if (listenerRecognition) {
        listenerRecognition = null;
    }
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

renderSavedListenerPhrases();
