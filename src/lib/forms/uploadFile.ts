import { getSignedUploadUrl } from "@/lib/data/storage";

/**
Uploads a file straight from the browser to S3 using a server-signed URL. Keeping the PUT in the
browser avoids routing the file bytes through a server action, which is subject to body size
limits. Returns the public URL on success, or undefined if the upload failed.
 */
const uploadFile = async (file: File): Promise<string | undefined> => {
    const { url, publicUrl } = await getSignedUploadUrl(file.name);

    const response = await fetch(url, {
        method: "PUT",
        body: file
    });

    if (!response.ok) {
        return undefined;
    }

    return publicUrl;
};

export { uploadFile };
