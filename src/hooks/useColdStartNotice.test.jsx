import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";

vi.mock("../api/httpClient", () => ({ warmUpServer: vi.fn() }));

import { useColdStartNotice } from "./useColdStartNotice";
import { warmUpServer } from "../api/httpClient";

describe("useColdStartNotice", () => {

    beforeEach(() => {
        vi.useFakeTimers();
        warmUpServer.mockClear();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("pings the server once on mount", () => {
        const { rerender } = renderHook(({ busy }) => useColdStartNotice(busy), { initialProps: { busy: false } });
        rerender({ busy: true });
        expect(warmUpServer).toHaveBeenCalledTimes(1);
    });

    it("turns on only after a submit has been pending for 5s, and resets when it ends", () => {
        const { result, rerender } = renderHook(({ busy }) => useColdStartNotice(busy), { initialProps: { busy: true } });

        act(() => { vi.advanceTimersByTime(4999); });
        expect(result.current).toBe(false);

        act(() => { vi.advanceTimersByTime(1); });
        expect(result.current).toBe(true);

        rerender({ busy: false });
        expect(result.current).toBe(false);
    });

});
