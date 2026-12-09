import { getSignedUploadUrl } from "@/lib/data/storage";

/**
Uploads a file straight from the browser to S3 using a server-signed URL. Keeping the PUT in the
browser avoids routing the file bytes through a server action, which is subject to body size
limits. Returns the public URL on success, or undefined if the upload failed.
 */
const uploadFile = async (file: File): Promise<string | undefined> => {
    try {
        const { url, publicUrl } = await getSignedUploadUrl(file.name);

        const response = await fetch(url, {
            method: "PUT",
            body: file
        });

        if (!response.ok) {
            return undefined;
        }

        return publicUrl;
    } catch (error) {
        // A network error or CORS rejection makes fetch throw. Treat it the same as a
        // failed response so the form can show an upload error instead of hanging.
        console.error("File upload failed.", error);
        return undefined;
    }
};

export { uploadFile };
