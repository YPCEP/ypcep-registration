"use server";

import { getSql } from "@/lib/data/database";

const createRegistration = async (
    role_id: string,
    group_id: string,
    data: Record<string, string>
): Promise<boolean | string> => {
    const sql = await getSql();

    const dataJSON = Object(data);
    try {
        const [registration] = await sql<
            { id: string }[]
        >`insert into registration (role_id, data) values (${role_id}, ${dataJSON}::jsonb) returning id`;
        const registrationId = registration.id;

        try {
            await sql`insert into groupmemberlink (group_id, member_id) values (${group_id}, ${registrationId})`;
        } catch (error) {
            console.error(error);
            return "Registration created, but failed to add to region.";
        }
    } catch (error) {
        console.error(error);
        return "Could not create registration.";
    }

    return true;
};

const submitForm = async (
    captchaToken: string,
    data: Record<string, string>,
    role: string
): Promise<string | undefined> => {
    const groupId = data.group_id as string;
    delete data.group_id;

    // Attached files are uploaded straight from the browser to S3 before this
    // server action runs, so every remaining value is already a string.
    const response = await createRegistration(role, groupId, data);
    if (typeof response === "string") {
        return response;
    }

    // The registration was created successfully.
    return undefined;
};

const checkEmail = async (email: string): Promise<boolean> => {
    const sql = await getSql();

    try {
        const existing = await sql`select 1 from registration where data->>'Email' = ${email}`;

        return !!existing.length;
    } catch (error) {
        console.error(error);
        return false;
    }
};

export { checkEmail, submitForm };
