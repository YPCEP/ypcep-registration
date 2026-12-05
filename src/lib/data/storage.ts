"use server";

import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({
    region: process.env.S3_REGION,
    endpoint: process.env.S3_ENDPOINT,
    forcePathStyle: true,
    requestChecksumCalculation: "WHEN_REQUIRED",
    credentials: {
        accessKeyId: process.env.S3_ACCESS_ID!,
        secretAccessKey: process.env.S3_ACCESS_KEY!
    }
});

interface SignedUrl {
    url: string;
    key: string;
    publicUrl: string;
}

const getSignedUploadUrl = async (filename: string): Promise<SignedUrl> => {
    const key = `registration-data/${crypto.randomUUID()}-${filename}`;

    const command = new PutObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME!,
        Key: key
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });

    return {
        url: uploadUrl,
        key: key,
        publicUrl: `${process.env.S3_PUBLIC_ROOT!}/${key}`
    };
};

export { getSignedUploadUrl };
export type { SignedUrl };
