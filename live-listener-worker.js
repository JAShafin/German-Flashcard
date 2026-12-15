const GEMINI_TOKEN_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/auth_tokens";
const TRANSCRIPTION_SETUP = {
    model: "models/gemini-transcribe-live-1",
    generationConfig: { responseModalities: ["TEXT"] },
    inputAudioTranscription: {
        languageCodes: ["de-DE"],
        mode: "VERBATIM"
    }
};
const requestTimesByIp = new Map();

export default {
    async fetch(request, env) {
        return handleLiveListenerRequest(request, env);
    }
};

async function handleLiveListenerRequest(request, env) {
    const origin = request.headers.get("Origin");
    const allowedOrigin = env.ALLOWED_ORIGIN;
    const corsHeaders = {
        "Access-Control-Allow-Origin": allowedOrigin || "",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Cache-Control": "no-store",
        "Vary": "Origin"
    };

    if (!allowedOrigin || origin !== allowedOrigin) {
        return jsonResponse({ error: "Origin is not allowed." }, 403, corsHeaders);
    }

    if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: corsHeaders });
    }

    const url = new URL(request.url);
    if (url.pathname !== "/token" || request.method !== "POST") {
        return jsonResponse({ error: "Not found." }, 404, corsHeaders);
    }

    if (!env.GEMINI_API_KEY) {
        return jsonResponse({ error: "The Worker is missing its GEMINI_API_KEY secret." }, 503, corsHeaders);
    }

    const ipAddress = request.headers.get("CF-Connecting-IP") || "unknown";
    if (!isWithinRateLimit(ipAddress)) {
        return jsonResponse({ error: "Too many transcription sessions started. Wait a minute and try again." }, 429, corsHeaders);
    }

    const now = Date.now();
    const tokenRequest = {
        uses: 1,
        expireTime: new Date(now + 30 * 60 * 1000).toISOString(),
        newSessionExpireTime: new Date(now + 60 * 1000).toISOString(),
        bidiGenerateContentSetup: TRANSCRIPTION_SETUP
    };

    let response;
    try {
        response = await fetch(GEMINI_TOKEN_ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": env.GEMINI_API_KEY
            },
            body: JSON.stringify(tokenRequest)
        });
    } catch (error) {
        console.error("Could not reach Gemini Live API:", error.message);
        return jsonResponse({ error: "Could not reach Google's live transcription service." }, 502, corsHeaders);
    }

    let result;
    try {
        result = await response.json();
    } catch (error) {
        console.error("Gemini token response was not valid JSON:", error.message);
        return jsonResponse({ error: "Google returned an invalid token response." }, 502, corsHeaders);
    }
    if (!response.ok || typeof result.name !== "string" || !result.name) {
        console.error("Gemini token request failed:", response.status);
        const message = result.error && result.error.message
            ? result.error.message
            : "Google did not issue a live transcription token.";
        return jsonResponse({ error: message }, response.status >= 400 && response.status < 500 ? response.status : 502, corsHeaders);
    }

    return jsonResponse({ token: result.name }, 200, corsHeaders);
}

function isWithinRateLimit(ipAddress) {
    const now = Date.now();
    if (requestTimesByIp.size > 1000) {
        for (const [ip, timestamps] of requestTimesByIp) {
            const recent = timestamps.filter(timestamp => now - timestamp < 60_000);
            if (recent.length) requestTimesByIp.set(ip, recent);
            else requestTimesByIp.delete(ip);
        }
    }
    const recentRequests = (requestTimesByIp.get(ipAddress) || [])
        .filter(timestamp => now - timestamp < 60_000);
    if (recentRequests.length >= 8) {
        requestTimesByIp.set(ipAddress, recentRequests);
        return false;
    }

    recentRequests.push(now);
    requestTimesByIp.set(ipAddress, recentRequests);
    return true;
}

function jsonResponse(body, status, headers) {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            ...headers,
            "Content-Type": "application/json; charset=utf-8"
        }
    });
}
