const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
const TOKEN_KEY = "authToken";
const TIMEOUT_MS = 15000;

// Render's free plan puts the backend to sleep after ~15 idle minutes, and
// the first request after that takes 30-50s while it boots. 15s is fine for
// a warm server, but for signup/login (the first request a new visitor
// ever makes) it gave up mid-boot, showed a timeout, and could even leave
// a half-finished signup behind (the server created the account after the
// browser stopped waiting, so the retry got "e-mail already exists").
export const COLD_START_TIMEOUT_MS = 60000;

// Single shared request helper for every API module - previously each of
// progressApi/lessonProgressApi/flashcardApi/videoProgressApi/eventsApi/
// userApi/authApi duplicated its own near-identical version of this
// function, and only some of them guarded against fetch() itself throwing
// (a network error, not just a non-2xx response), so the error message the
// user saw for the same underlying problem depended on which endpoint they
// happened to hit. This is the one place that now standardizes it: a lost
// connection, a timeout, and a 5xx all get a consistent, Portuguese message.
export async function request(path, { token: explicitToken, timeoutMs = TIMEOUT_MS, ...options } = {}) {

    const token = explicitToken ?? localStorage.getItem(TOKEN_KEY);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    let response;

    try {
        response = await fetch(`${API_URL}${path}`, {
            ...options,
            signal: controller.signal,
            headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...options.headers
            }
        });
    } catch (error) {
        if (error.name === "AbortError") {
            throw new Error("Tempo de conexão esgotado. Tente novamente.", { cause: error });
        }
        throw new Error("Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.", { cause: error });
    } finally {
        clearTimeout(timeoutId);
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        // `status` is what lets a caller (see AuthProvider's use of this
        // for /auth/me) tell "the server actually answered, and said no"
        // apart from the network/timeout case above, which never reaches
        // here and never gets a `status` at all.
        const message = response.status >= 500
            ? (data.error || "Erro no servidor. Tente novamente em instantes.")
            : (data.error || "Algo deu errado. Tente novamente.");
        const error = new Error(message);
        error.status = response.status;
        throw error;
    }

    return data;
}

// Fire-and-forget ping so a sleeping Render instance starts booting while
// the visitor is still typing, instead of only once they press submit.
// /health lives at the server root, outside /api. Errors are ignored: this
// is purely a head start, the real request has its own timeout and message.
export function warmUpServer() {
    try {
        fetch(`${new URL(API_URL).origin}/health`, { mode: "no-cors" }).catch(() => {});
    } catch {
        // Unparseable API_URL - nothing to warm up.
    }
}
