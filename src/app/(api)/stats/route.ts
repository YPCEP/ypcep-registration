import { cacheControl, corsHeaders, isAllowedOrigin, readEdgeCache, writeEdgeCache } from "@/lib/api/publicStats";
import { getSql } from "@/lib/data/database";

/**
Public counts for the program homepage: young professionals, combined coaches/mentors, and the
number of enabled regions. Pending and rejected registrations are excluded, and a region is enabled
when it is open for registration (`registrations_open`).

The response is cached at the edge on Cloudflare (see `@/lib/api/publicStats`). The route stays
dynamic, so the database is never queried at build time.
 */
export async function GET(request: Request) {
    if (!isAllowedOrigin(request.headers.get("origin"))) {
        return new Response(null, { status: 403 });
    }

    const cached = await readEdgeCache(request);
    if (cached) {
        return cached;
    }

    try {
        const sql = await getSql();
        // postgres.js returns int8 counts as strings, so they are converted to numbers below.
        const [counts] = await sql<{ young_professionals: string; coaches_mentors: string; enabled_regions: string }[]>`
            select
                count(*) filter (where role_id = 'youngprofessional') as young_professionals,
                count(*) filter (where role_id in ('coach', 'mentor')) as coaches_mentors,
                (select count(*) from "group" where registrations_open is true) as enabled_regions
            from registration
            where status not in ('pending', 'rejected')`;

        const response = Response.json(
            {
                youngProfessionals: Number(counts.young_professionals),
                coachesMentors: Number(counts.coaches_mentors),
                enabledRegions: Number(counts.enabled_regions)
            },
            { headers: { ...corsHeaders(), "Cache-Control": cacheControl() } }
        );

        await writeEdgeCache(request, response);

        return response;
    } catch (error) {
        console.error("Failed to load the registration counts.", error);

        return Response.json(
            { error: "Could not load the registration counts." },
            { status: 500, headers: corsHeaders() }
        );
    }
}

export async function OPTIONS(request: Request) {
    if (!isAllowedOrigin(request.headers.get("origin"))) {
        return new Response(null, { status: 403 });
    }

    return new Response(null, { status: 204, headers: corsHeaders() });
}
