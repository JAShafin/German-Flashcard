const OFFSCREEN_DOCUMENT_PATH = "offscreen.html";
const DISNEY_PLUS_URL = /^https:\/\/(?:www\.)?disneyplus\.com(?:\/|$)/i;
let startingTabId = null;
let activeCaptureTabId = null;

chrome.action.onClicked.addListener(tab => {
    if (typeof tab.id !== "number") return;

    const url = tab.url || tab.pendingUrl || "";
    if (!DISNEY_PLUS_URL.test(url)) {
        showActionState(tab.id, "!", "Open the Disney+ video tab, then click to start captions.");
        return;
    }

    let streamIdPromise;
    try {
        streamIdPromise = chrome.tabCapture.getMediaStreamId({ targetTabId: tab.id });
        streamIdPromise.catch(() => {});
    } catch (error) {
        showActionState(tab.id, "!", `Could not capture this tab: ${error.message}`);
        return;
    }

    toggleCapture(tab.id, streamIdPromise).catch(error => {
        showOverlayMessage(tab.id, { type: "error", text: error.message });
        showActionState(tab.id, "!", error.message);
    });
});

chrome.runtime.onMessage.addListener(message => {
    if (message.target !== "background") return false;
    if (typeof message.tabId !== "number") return false;

    if (message.type === "capture-status") {
        if (/transcription disconnected/i.test(message.text)) {
            activeCaptureTabId = null;
            chrome.storage.session.remove("activeCaptureTabId").catch(error => {
                console.error("Could not clear the disconnected capture state:", error);
            });
        }
        showOverlayMessage(message.tabId, { type: "status", text: message.text });
        return false;
    }
    if (message.type === "caption") {
        showOverlayMessage(message.tabId, {
            type: "caption",
            kind: message.kind,
            text: message.text
        });
        return false;
    }
    return false;
});

chrome.tabs.onRemoved.addListener(tabId => {
    stopCaptureIfTabClosed(tabId).catch(error => {
        console.error("Could not stop capture after its tab closed:", error);
    });
});

async function toggleCapture(tabId, streamIdPromise) {
    const { activeCaptureTabId: savedTabId } = await chrome.storage.session.get("activeCaptureTabId");
    const currentTabId = typeof savedTabId === "number" ? savedTabId : activeCaptureTabId;

    if (currentTabId === tabId) {
        await stopCapture(tabId);
        return;
    }
    if (typeof currentTabId === "number") {
        throw new Error("Stop captions in the other tab before starting here.");
    }
    if (startingTabId === tabId) return;

    startingTabId = tabId;
    try {
        const { geminiApiKey } = await chrome.storage.local.get("geminiApiKey");
        if (!geminiApiKey) {
            await streamIdPromise.catch(() => null);
            await chrome.runtime.openOptionsPage();
            throw new Error("Add your Gemini API key in the extension options, then click the toolbar icon again.");
        }

        const streamId = await streamIdPromise;
        await chrome.scripting.insertCSS({
            target: { tabId },
            files: ["overlay.css"]
        });
        await chrome.scripting.executeScript({
            target: { tabId },
            files: ["overlay.js"]
        });
        await ensureOffscreenDocument();
        await chrome.storage.session.set({ activeCaptureTabId: tabId });

        const response = await chrome.runtime.sendMessage({
            target: "offscreen",
            type: "start-capture",
            tabId,
            streamId,
            geminiApiKey
        });
        if (!response || !response.ok) {
            throw new Error(response && response.error ? response.error : "Audio capture did not start.");
        }

        activeCaptureTabId = tabId;
        showActionState(tabId, "ON", "Captions are on. Click the extension icon again to stop.");
    } catch (error) {
        await chrome.storage.session.remove("activeCaptureTabId");
        throw error;
    } finally {
        startingTabId = null;
    }
}

async function stopCapture(tabId, notifyTab = true) {
    if (await hasOffscreenDocument()) {
        const response = await chrome.runtime.sendMessage({
            target: "offscreen",
            type: "stop-capture"
        });
        if (!response || !response.ok) {
            throw new Error(response && response.error ? response.error : "The audio capture did not stop.");
        }
    }

    activeCaptureTabId = null;
    await chrome.storage.session.remove("activeCaptureTabId");
    if (notifyTab) showOverlayMessage(tabId, { type: "stop" });
    showActionState(tabId, "", "Captions stopped.");
}

async function stopCaptureIfTabClosed(tabId) {
    const { activeCaptureTabId: savedTabId } = await chrome.storage.session.get("activeCaptureTabId");
    if (tabId !== activeCaptureTabId && tabId !== savedTabId) return;
    await stopCapture(tabId, false);
}

async function ensureOffscreenDocument() {
    if (await hasOffscreenDocument()) return;

    try {
        await chrome.offscreen.createDocument({
            url: OFFSCREEN_DOCUMENT_PATH,
            reasons: ["USER_MEDIA", "AUDIO_PLAYBACK"],
            justification: "Capture active-tab audio for live German captions and keep playback audible."
        });
    } catch (error) {
        if (await hasOffscreenDocument()) return;
        throw error;
    }
}

async function hasOffscreenDocument() {
    const contexts = await chrome.runtime.getContexts({
        contextTypes: ["OFFSCREEN_DOCUMENT"],
        documentUrls: [chrome.runtime.getURL(OFFSCREEN_DOCUMENT_PATH)]
    });
    return contexts.length > 0;
}

function showOverlayMessage(tabId, message) {
    chrome.tabs.sendMessage(tabId, { target: "caption-overlay", ...message }).catch(error => {
        console.error("Could not send caption update to the video tab:", error);
    });
}

function showActionState(tabId, badge, title) {
    chrome.action.setBadgeText({ tabId, text: badge }).catch(error => {
        console.error("Could not update the extension badge:", error);
    });
    chrome.action.setTitle({ tabId, title }).catch(error => {
        console.error("Could not update the extension title:", error);
    });
}
