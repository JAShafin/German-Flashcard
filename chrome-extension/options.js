const apiKeyInput = document.getElementById("api-key");
const statusMessage = document.getElementById("status");

document.getElementById("save-key").addEventListener("click", saveApiKey);
document.getElementById("remove-key").addEventListener("click", removeApiKey);
initialize();

async function initialize() {
    const { geminiApiKey } = await chrome.storage.local.get("geminiApiKey");
    statusMessage.textContent = geminiApiKey
        ? "A Gemini API key is saved in this Chrome profile."
        : "No API key saved.";
}

async function saveApiKey() {
    const key = apiKeyInput.value.trim();
    if (!key) {
        statusMessage.textContent = "Paste your Gemini API key first.";
        return;
    }

    await chrome.storage.local.set({ geminiApiKey: key });
    apiKeyInput.value = "";
    statusMessage.textContent = "API key saved in this Chrome profile.";
}

async function removeApiKey() {
    await chrome.storage.local.remove("geminiApiKey");
    apiKeyInput.value = "";
    statusMessage.textContent = "Saved API key removed.";
}
