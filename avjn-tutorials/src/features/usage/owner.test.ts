import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const signedIn = (userDetails?: string) =>
    vi
        .spyOn(window, "fetch")
        .mockImplementation(async () => new Response(JSON.stringify({ clientPrincipal: userDetails ? { userDetails } : null })));

beforeEach(() => vi.resetModules());

describe("the Usage tab", () => {
    it("shows while the owner is signed in, and from then on", async () => {
        signedIn("nyconfidential");
        const { useShowUsage } = await import("./owner");

        const { result } = renderHook(() => useShowUsage());

        await waitFor(() => expect(result.current).toBe(true));
        expect(localStorage.getItem("csharp-tutorial:usage")).toBe("1");
    });

    it("stays hidden from anyone else", async () => {
        const fetch = signedIn("somebody");
        const { useShowUsage, signedInName } = await import("./owner");

        const { result } = renderHook(() => useShowUsage());

        await expect(signedInName()).resolves.toBe("somebody");
        expect(fetch).toHaveBeenCalled();
        expect(result.current).toBe(false);
    });

    it("shows on the address the sign-in comes back to", async () => {
        window.history.replaceState(null, "", "/?usage");
        const { useShowUsage } = await import("./owner");

        expect(renderHook(() => useShowUsage()).result.current).toBe(true);
    });

    it("has no name where there is no sign-in", async () => {
        vi.spyOn(window, "fetch").mockResolvedValue(new Response("not found", { status: 404 }));
        const { signedInName } = await import("./owner");

        await expect(signedInName()).resolves.toBeUndefined();
    });
});
