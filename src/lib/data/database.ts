"use server";

import postgres from "postgres";

const getSql = async () => {
    return postgres("", {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432),
        database: process.env.DB_DATABASE || "postgres",
        username: process.env.DB_USERNAME || "postgres",
        password: process.env.DB_PASSWORD
    });
};

export { getSql };
