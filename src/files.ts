import { readFile } from "node:fs/promises";

/**
 * Reads a text file, replacing the native "not found" error with a clearer one.
 *
 * @param path - Location of the file.
 * @param description - What the file is, used in the error message (for example, "Progress file").
 * @returns The contents of the file, decoded as UTF-8.
 * @throws {Error} If the file does not exist, with the message `<description> not found: <path>`.
 * The original error is kept as `cause`. Any other failure is rethrown unchanged.
 */
export async function readTextFile(path: string, description: string): Promise<string> {
    try {
        return await readFile(path, "utf8");
    } catch (error) {
        if (isFileNotFound(error)) {
            throw new Error(`${description} not found: ${path}`, { cause: error });
        }

        throw error;
    }
}

/** Checks that an error reports a file that does not exist (Node code `ENOENT`). */
function isFileNotFound(error: unknown): boolean {
    return error instanceof Error && "code" in error && error.code === "ENOENT";
}
