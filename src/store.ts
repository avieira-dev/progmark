import { readFile, writeFile } from "node:fs/promises";
import type { ProgressEntry } from "./render.js";

/** The contents of a progress file. */
export interface ProgressData {
    title: string;
    entries: ProgressEntry[];
}

/**
 * Parses the text of a progress file and validates its shape.
 *
 * Only the format is checked here (types of each field). Whether a
 * percentage is within range is validated later, when it is rendered.
 *
 * @param text - The raw contents of the file.
 * @returns The title and the entries, in file order.
 * @throws {Error} If the text is not valid JSON, or does not match the progress file format.
 */
export function parseProgress(text: string): ProgressData {
    const parsed = parseJson(text);

    if (!isRecord(parsed)) {
        throw new Error("Progress file must contain an object");
    }

    if (typeof parsed.title !== "string") {
        throw new Error("Title must be a string");
    }

    if (!Array.isArray(parsed.entries)) {
        throw new Error("Entries must be an array");
    }

    if (!parsed.entries.every(isProgressEntry)) {
        throw new Error("Each entry must have a name (string) and a percent (number)");
    }

    return { title: parsed.title, entries: parsed.entries };
}

/**
 * Serializes progress data to the text of a progress file.
 *
 * The output uses two-space indentation and ends with a newline,
 * so the file stays readable and produces clean diffs.
 *
 * @param data - The title and the entries to write.
 * @returns The text to save.
 */
export function serializeProgress(data: ProgressData): string {
    return JSON.stringify(data, null, 2) + "\n";
}

/**
 * Reads and parses a progress file from disk.
 *
 * @param path - Location of the file.
 * @returns The title and the entries, in file order.
 * @throws {Error} If the file does not exist, or if its contents are not a valid progress file.
 * Any other read failure (for example, missing permission) is rethrown unchanged.
 */
export async function loadProgress(path: string): Promise<ProgressData> {
    const text = await readTextFile(path);

    return parseProgress(text);
}

/**
 * Writes progress data to a file, replacing its previous contents.
 *
 * @param path - Location of the file.
 * @param data - The title and the entries to write.
 */
export async function saveProgress(path: string, data: ProgressData): Promise<void> {
    await writeFile(path, serializeProgress(data), "utf8");
}

/**
 * Reads a text file, replacing the native "not found" error with a clearer one.
 *
 * @throws {Error} If the file does not exist. The original error is kept as `cause`.
 * Any other failure is rethrown unchanged.
 */
async function readTextFile(path: string): Promise<string> {
    try {
        return await readFile(path, "utf8");
    } catch (error) {
        if (isFileNotFound(error)) {
            throw new Error(`Progress file not found: ${path}`, { cause: error });
        }

        throw error;
    }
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
        throw new Error("Progress file is not valid JSON", { cause: error });
    }
}

/** Checks that an error reports a file that does not exist (Node code `ENOENT`). */
function isFileNotFound(error: unknown): boolean {
    return error instanceof Error && "code" in error && error.code === "ENOENT";
}

/** Checks that a value is a plain object: not `null` and not an array. */
function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Checks that a value has the shape of a progress entry. */
function isProgressEntry(value: unknown): value is ProgressEntry {
    return isRecord(value) && typeof value.name === "string" && typeof value.percent === "number";
}
