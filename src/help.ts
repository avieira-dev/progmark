import {
    DEFAULT_ADD_PERCENT,
    DEFAULT_FILE,
    DEFAULT_README,
    DEFAULT_SECTION,
    DEFAULT_WIDTH,
} from "./args.js";

const CREDITS = "Created by Alexandre Vieira (https://github.com/avieira-dev)";

/** Spaces between the name column and the description column. */
const COLUMN_GAP = 3;

/**
 * Builds the text shown by `progmark --help`.
 *
 * The default values come from the argument parser, so the text cannot drift
 * from the behavior. The text has no trailing newline: the entry point adds it.
 *
 * @returns The help text, with lines separated by `\n`.
 */
export function helpText(): string {
    const commands: Array<[string, string]> = [
        ["set", "Update the percentage of an existing entry"],
        ["add", `Add a new entry (percent defaults to ${DEFAULT_ADD_PERCENT})`],
    ];

    const options: Array<[string, string]> = [
        ["-f, --file <path>", `Progress file (default: ${DEFAULT_FILE})`],
        ["-r, --readme <path>", `Markdown file that holds the table (default: ${DEFAULT_README})`],
        ["-s, --section <name>", `Name of the section that holds the table (default: ${DEFAULT_SECTION})`],
        ["-w, --width <number>", `Bar length, an integer from 20 to 100 (default: ${DEFAULT_WIDTH})`],
        ["-h, --help", "Show this help"],
        ["-v, --version", "Show the version"],
    ];

    return [
        "progmark - keep progress tables in your README up to date",
        "",
        "Usage:",
        "  progmark set <name> <percent> [options]",
        "  progmark add <name> [percent] [options]",
        "  progmark --help",
        "  progmark --version",
        "",
        "Commands:",
        ...alignColumns(commands),
        "",
        "Options:",
        ...alignColumns(options),
        "",
        "Examples:",
        '  progmark add "Binary Search Trees"',
        '  progmark set "Binary Search Trees" 35',
        "",
        CREDITS,
    ].join("\n");
}

/** Formats rows of `[name, description]` as two aligned columns, indented by two spaces. */
function alignColumns(rows: Array<[string, string]>): string[] {
    const nameWidth = Math.max(...rows.map(([name]) => name.length)) + COLUMN_GAP;

    return rows.map(([name, description]) => `  ${name.padEnd(nameWidth)}${description}`);
}
