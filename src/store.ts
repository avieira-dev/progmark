import { readTextFile, writeTextFile } from "./files.js";
import type { ProgressEntry } from "./render.js";
import { verifyName, verifyPercent } from "./validation.js";

/** The contents of a progress file. */
export interface ProgressData {
    title: string;
    entries: ProgressEntry[];
}

/**
 * Parses the text of a progress file and validates its shape.
 *
 * Only the format is checked here (types of each field, and that no two entries
 * share a name). Whether a percentage is within range is validated later, when it
 * is rendered or changed.
 *
 * Two entries with the same name are rejected, because a command could not tell
 * which one it should change. Names are compared exactly, as in {@link setPercent}.
 *
 * @param text - The raw contents of the file.
 * @returns The title and the entries, in file order.
 * @throws {Error} If the text is not valid JSON, does not match the progress file format,
 * or has two entries with the same name. The first name that repeats, in file order, is reported.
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

    const repeated = findRepeatedName(parsed.entries);

    if (repeated !== undefined) {
        throw new Error(`Duplicate entry name: "${repeated}"`);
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
    const text = await readTextFile(path, "Progress file");

    return parseProgress(text);
}

/**
 * Writes progress data to a file, replacing its previous contents.
 *
 * The file is replaced atomically (see {@link writeTextFile}), so a failure in the
 * middle never leaves it half-written: it keeps either the old contents or the new ones.
 *
 * @param path - Location of the file.
 * @param data - The title and the entries to write.
 */
export async function saveProgress(path: string, data: ProgressData): Promise<void> {
    await writeTextFile(path, serializeProgress(data));
}

/**
 * Returns a copy of the data with the percent of one entry changed.
 *
 * The original data is not modified. The name must match an existing entry
 * exactly (case-sensitive), so a typo is reported instead of creating a new entry.
 *
 * @param data - The current progress data.
 * @param name - Name of the entry to update.
 * @param percent - New completion percentage, an integer from 0 to 100.
 * @returns New data with the entry updated and everything else unchanged.
 * @throws {Error} If `percent` is not a number, is not an integer, or is out of range,
 * or if no entry has the given name. The percent is validated first.
 */
export function setPercent(data: ProgressData, name: string, percent: number): ProgressData {
    const [validPercent, percentError] = verifyPercent(percent);

    if (!validPercent) {
        throw new Error(percentError);
    }

    if (!data.entries.some((entry) => entry.name === name)) {
        throw new Error(`Entry not found: "${name}"`);
    }

    return {
        ...data,
        entries: data.entries.map((entry) => (entry.name === name ? { ...entry, percent } : entry)),
    };
}

/**
 * Returns a copy of the data with a new entry added at the end.
 *
 * The original data is not modified. The name and the percent are validated
 * first, in that order, and only then is the existing data consulted. Names are
 * compared exactly (case-sensitive), as in {@link setPercent}, so the tool never
 * guesses that two different names mean the same entry.
 *
 * @param data - The current progress data.
 * @param name - Name of the new entry.
 * @param percent - Starting completion percentage, an integer from 0 to 100.
 * @returns New data with the entry added at the end and everything else unchanged.
 * @throws {Error} If the name is empty, has surrounding whitespace or contains a line break or `|`;
 * if `percent` is not a number, is not an integer, or is out of range;
 * or if an entry with the same name already exists.
 */
export function addEntry(data: ProgressData, name: string, percent: number): ProgressData {
    const [validName, nameError] = verifyName(name);

    if (!validName) {
        throw new Error(nameError);
    }

    const [validPercent, percentError] = verifyPercent(percent);

    if (!validPercent) {
        throw new Error(percentError);
    }

    if (data.entries.some((entry) => entry.name === name)) {
        throw new Error(`Entry already exists: "${name}"`);
    }

    return {
        ...data,
        entries: [...data.entries, { name, percent }],
    };
}

/**
 * Finds the first entry whose name was already used by an earlier entry.
 *
 * @param entries - The entries, in file order.
 * @returns The repeated name, or `undefined` when all names are different.
 */
function findRepeatedName(entries: ProgressEntry[]): string | undefined {
    const seen = new Set<string>();

    for (const entry of entries) {
        if (seen.has(entry.name)) {
            return entry.name;
        }

        seen.add(entry.name);
    }

    return undefined;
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
