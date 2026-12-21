(() => {
    if (window.__germanCaptionOverlayInstalled) return;
    window.__germanCaptionOverlayInstalled = true;

    let overlay = null;
    let captionText = null;
    let statusText = null;
    let clearTimer = 0;
    let videoObserver = null;

    chrome.runtime.onMessage.addListener(message => {
        if (message.target !== "caption-overlay") return;

        if (message.type === "status") {
            showStatus(message.text);
        } else if (message.type === "error") {
            showStatus(message.text, true);
        } else if (message.type === "caption") {
            showCaption(message.text, message.kind);
        } else if (message.type === "stop") {
            removeOverlay();
        }
    });

    document.addEventListener("fullscreenchange", positionOverlay);
    window.addEventListener("resize", positionOverlay);

    function ensureOverlay() {
        if (!overlay) {
            overlay = document.createElement("div");
            overlay.id = "german-live-caption-overlay";
            overlay.setAttribute("aria-live", "assertive");

            statusText = document.createElement("div");
            statusText.className = "german-live-caption-status";
            statusText.hidden = true;

            captionText = document.createElement("div");
            captionText.className = "german-live-caption-text";

            overlay.append(statusText, captionText);
        }

        positionOverlay();
        overlay.hidden = false;
        return overlay;
    }

    function positionOverlay() {
        if (!overlay) return;

        const host = document.fullscreenElement || document.body || document.documentElement;
        if (overlay.parentElement !== host) host.appendChild(overlay);
        overlay.dataset.fullscreen = document.fullscreenElement ? "true" : "false";

        const video = document.querySelector("video");
        const rect = video && video.getBoundingClientRect();
        if (rect && rect.width > 0 && rect.height > 0) {
            overlay.style.left = `${rect.left + rect.width / 2}px`;
            overlay.style.top = `${rect.top + rect.height * 0.84}px`;
            overlay.style.bottom = "auto";
            overlay.style.width = `${Math.min(rect.width * 0.86, 1200)}px`;
        } else {
            overlay.style.left = "50%";
            overlay.style.top = "auto";
            overlay.style.bottom = "10%";
            overlay.style.width = "min(86vw, 1200px)";
        }

        if (!videoObserver && video && typeof ResizeObserver !== "undefined") {
            videoObserver = new ResizeObserver(positionOverlay);
            videoObserver.observe(video);
        }
    }

    function showStatus(text, isError = false) {
        const root = ensureOverlay();
        window.clearTimeout(clearTimer);
        captionText.textContent = "";

        if (!isError && /listening to audio/i.test(text)) {
            statusText.hidden = true;
            statusText.textContent = "";
            return;
        }

        statusText.hidden = false;
        statusText.textContent = text;
        statusText.classList.toggle("is-error", isError);
        root.hidden = false;

        if (!isError) {
            clearTimer = window.setTimeout(removeOverlay, 4500);
        }
    }

    function showCaption(text, kind) {
        if (!text || !text.trim()) return;

        ensureOverlay();
        window.clearTimeout(clearTimer);
        statusText.hidden = true;
        statusText.textContent = "";
        statusText.classList.remove("is-error");
        captionText.textContent = text.trim();
        captionText.classList.toggle("is-interim", kind === "interim");
        overlay.hidden = false;

        if (kind === "final") {
            clearTimer = window.setTimeout(() => {
                if (captionText && !captionText.classList.contains("is-interim")) {
                    captionText.textContent = "";
                    overlay.hidden = true;
                }
            }, 4000);
        }
    }

    function removeOverlay() {
        window.clearTimeout(clearTimer);
        if (videoObserver) {
            videoObserver.disconnect();
            videoObserver = null;
        }
        if (overlay) overlay.remove();
        overlay = null;
        captionText = null;
        statusText = null;
    }
})();
