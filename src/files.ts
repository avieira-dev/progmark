import { randomUUID } from "node:crypto";
import { open, readFile, rename, rm } from "node:fs/promises";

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

/**
 * Writes a text file so that readers see either the old contents or the new ones,
 * never a half-written file.
 *
 * The text is written to a temporary file in the same directory, flushed to disk,
 * and then renamed over the target. A rename is atomic inside one file system, and
 * that is why the temporary file lives next to the target. If any step fails, the
 * temporary file is removed and the target is left as it was.
 *
 * Known limits: the new file gets the default permissions instead of the ones of
 * the file it replaces, and a symbolic link at `path` is replaced by a regular
 * file instead of updating the file it points to.
 *
 * @param path - Location of the file. Its directory must exist.
 * @param text - The contents to write, encoded as UTF-8.
 * @throws {Error} If the temporary file cannot be written or renamed. The error of the
 * file system is rethrown unchanged.
 */
export async function writeTextFile(path: string, text: string): Promise<void> {
    const temporary = `${path}.${randomUUID()}.tmp`;

    try {
        const handle = await open(temporary, "w");

        try {
            await handle.writeFile(text, "utf8");
            await handle.sync();
        } finally {
            await handle.close();
        }

        await rename(temporary, path);
    } catch (error) {
        await rm(temporary, { force: true });

        throw error;
    }
}

/** Checks that an error reports a file that does not exist (Node code `ENOENT`). */
function isFileNotFound(error: unknown): boolean {
    return error instanceof Error && "code" in error && error.code === "ENOENT";
}
