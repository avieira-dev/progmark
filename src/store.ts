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

/** Checks that a value is a plain object: not `null` and not an array. */
function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Checks that a value has the shape of a progress entry. */
function isProgressEntry(value: unknown): value is ProgressEntry {
    return isRecord(value) && typeof value.name === "string" && typeof value.percent === "number";
}
