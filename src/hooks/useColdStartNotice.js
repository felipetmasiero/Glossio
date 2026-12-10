import { useEffect, useState } from "react";

import { warmUpServer } from "../api/httpClient";

const SLOW_AFTER_MS = 5000;

// For the auth screens, the first thing a new visitor talks to the backend
// on. On mount it pings the server so a sleeping Render instance starts
// booting while the form is still being filled in. While a submit is in
// flight, it flips `isSlow` after 5s so the page can say the server is
// waking up instead of looking frozen for the 30-50s a cold start takes.
export function useColdStartNotice(isSubmitting) {

    const [isSlow, setIsSlow] = useState(false);

    useEffect(() => {
        warmUpServer();
    }, []);

    useEffect(() => {
        if (!isSubmitting) return undefined;
        const timeoutId = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
        return () => {
            clearTimeout(timeoutId);
            setIsSlow(false);
        };
    }, [isSubmitting]);

    return isSubmitting && isSlow;

}
