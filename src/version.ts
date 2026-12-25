import { fileURLToPath } from "node:url";
import { readTextFile } from "./files.js";

// The code runs from dist/src/, so the project's package.json is two folders up.
const PACKAGE_JSON = fileURLToPath(new URL("../../package.json", import.meta.url));

/**
 * Reads the version of a package from its package.json.
 *
 * The version is read at run time, so the number lives in a single place:
 * the package.json that npm itself uses.
 *
 * @param path - Location of the package.json. Defaults to the one of this project.
 * @returns The version, for example `1.0.0`.
 * @throws {Error} If the file does not exist, is not valid JSON, or has no text `version`.
 */
export async function readVersion(path = PACKAGE_JSON): Promise<string> {
    const text = await readTextFile(path, "package.json");
    const parsed = parseJson(text);

    if (
        typeof parsed === "object" &&
        parsed !== null &&
        "version" in parsed &&
        typeof parsed.version === "string"
    ) {
        return parsed.version;
    }

    throw new Error("package.json has no version");
}

/**
 * Parses JSON text, replacing the native error with a clearer one.
 *
 * @throws {Error} If the text is not valid JSON. The original error is kept as `cause`.
 */
function parseJson(text: string): unknown {
    try {
        return JSON.parse(text);
    } catch (error) {
        throw new Error("package.json is not valid JSON", { cause: error });
    }
}
