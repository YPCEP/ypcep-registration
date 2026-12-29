export const CACHE_MAX_AGE_SECONDS = 1200;

const CACHE_NAME = "registration-stats";

const DEFAULT_HOMEPAGE_ORIGIN = "https://byums-mentoring.byu.edu";

const getHomepageOrigin = (): string => process.env.HOMEPAGE_ORIGIN ?? DEFAULT_HOMEPAGE_ORIGIN;

// Requests without an origin are not cross-origin (server-to-server or same-origin), so they are
// allowed. A request from another site is refused outright.
export const isAllowedOrigin = (requestOrigin: string | null): boolean =>
    requestOrigin === null || requestOrigin === getHomepageOrigin();

export const corsHeaders = (): Record<string, string> => ({
    "Access-Control-Allow-Origin": getHomepageOrigin(),
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400"
});

export const cacheControl = (): string => `public, max-age=${CACHE_MAX_AGE_SECONDS}, s-maxage=${CACHE_MAX_AGE_SECONDS}`;

// Use cache API from Cloudflare Workers.
const openEdgeCache = async (): Promise<Cache | undefined> => {
    if (typeof caches === "undefined") {
        return undefined;
    }

    try {
        return await caches.open(CACHE_NAME);
    } catch (error) {
        console.error("Failed to open the public stats cache.", error);
        return undefined;
    }
};

export const readEdgeCache = async (request: Request): Promise<Response | undefined> => {
    const cache = await openEdgeCache();
    if (!cache) {
        return undefined;
    }

    try {
        return (await cache.match(request.url)) ?? undefined;
    } catch (error) {
        console.error("Failed to read the public stats cache.", error);
        return undefined;
    }
};

export const writeEdgeCache = async (request: Request, response: Response): Promise<void> => {
    const cache = await openEdgeCache();
    if (!cache) {
        return;
    }

    try {
        await cache.put(request.url, response.clone());
    } catch (error) {
        // A cache write must never take the response down with it.
        console.error("Failed to write the public stats cache.", error);
    }
};
