import { expect, test } from "@playwright/test";

// The endpoint locks browser access to the program homepage. The application falls back to this
// origin when `HOMEPAGE_ORIGIN` is not set, which is the case in the test stack.
const HOMEPAGE_ORIGIN = process.env.HOMEPAGE_ORIGIN ?? "https://byums-mentoring.byu.edu";

test.describe("registration stats endpoint", () => {
    test("returns the counts in a cacheable response", async ({ request }) => {
        const response = await request.get("/stats");

        expect(response.status()).toBe(200);
        expect(response.headers()["cache-control"]).toContain("s-maxage");

        const body = await response.json();
        expect(body).toEqual({
            youngProfessionals: expect.any(Number),
            coachesMentors: expect.any(Number),
            enabledRegions: expect.any(Number)
        });
    });

    test("allows the homepage origin", async ({ request }) => {
        const response = await request.get("/stats", { headers: { origin: HOMEPAGE_ORIGIN } });

        expect(response.status()).toBe(200);
        expect(response.headers()["access-control-allow-origin"]).toBe(HOMEPAGE_ORIGIN);
    });

    test("rejects another origin", async ({ request }) => {
        const response = await request.get("/stats", { headers: { origin: "https://example.com" } });

        expect(response.status()).toBe(403);
        expect(response.headers()["access-control-allow-origin"]).toBeUndefined();
    });

    test("answers the homepage preflight", async ({ request }) => {
        const response = await request.fetch("/stats", {
            method: "OPTIONS",
            headers: { origin: HOMEPAGE_ORIGIN }
        });

        expect(response.status()).toBe(204);
        expect(response.headers()["access-control-allow-origin"]).toBe(HOMEPAGE_ORIGIN);
        expect(response.headers()["access-control-allow-methods"]).toContain("GET");
    });
});
