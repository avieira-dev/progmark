import { parseArgs } from "node:util";

export const DEFAULT_FILE = "progress.json";
export const DEFAULT_README = "README.md";
export const DEFAULT_SECTION = "roadmap";
export const DEFAULT_WIDTH = 20;
export const DEFAULT_ADD_PERCENT = 0;

const HINT = 'Run "progmark --help" for usage.';

/** The options shared by every command that changes the progress file and the table. */
export interface TableOptions {
    /** Path of the progress file. */
    file: string;
    /** Path of the README to update. */
    readme: string;
    /** Name of the README section that holds the table. */
    section: string;
    /** Progress bar width. Not validated here: it may be NaN or out of range. */
    width: number;
}

/** The parsed form of the `progmark set` command. */
export interface SetCommand extends TableOptions {
    /** Identifies the command, so the code can tell commands apart. */
    command: "set";
    /** Name of the entry to update. */
    name: string;
    /** New percentage. Not validated here: it may be NaN or a decimal. */
    percent: number;
}

/** The parsed form of the `progmark add` command. */
export interface AddCommand extends TableOptions {
    /** Identifies the command, so the code can tell commands apart. */
    command: "add";
    /** Name of the new entry. Not validated here. */
    name: string;
    /** Starting percentage. Not validated here: it may be NaN or a decimal. */
    percent: number;
}

/** The parsed form of `progmark --help`. */
export interface HelpCommand {
    command: "help";
}

/** The parsed form of `progmark --version`. */
export interface VersionCommand {
    command: "version";
}

/** Any command the program understands. New commands are added to this union. */
export type Command = SetCommand | AddCommand | HelpCommand | VersionCommand;

/**
 * Parses the command line arguments of `progmark`.
 *
 * `--help` and `--version` are recognized anywhere in the arguments and take
 * precedence over everything else (help over version), so asking for help never fails.
 *
 * Numbers are only converted, not validated: text that is not a number becomes
 * `NaN`, and the rules (integer, range) are applied later, where the values are used.
 * The percent of `add` is optional and defaults to 0, but a percent that is given
 * and empty is `NaN`, not the default.
 *
 * Usage errors are short and point to `--help` for the details.
 *
 * @param args - The arguments after the program name, for example `["set", "Deque", "100"]`.
 * @returns The command, with defaults applied to the options that were not given.
 * @throws {Error} If an option is unknown or has no value, if the command is missing or unknown,
 * or if the arguments of the command are missing or there are extra ones.
 */
export function parseCommand(args: string[]): Command {
    const { values, positionals } = readArguments(args);

    if (values.help) {
        return { command: "help" };
    }

    if (values.version) {
        return { command: "version" };
    }

    if (positionals.length === 0) {
        throw new Error(`Missing command. ${HINT}`);
    }

    const [command, ...operands] = positionals;

    const options: TableOptions = {
        file: values.file ?? DEFAULT_FILE,
        readme: values.readme ?? DEFAULT_README,
        section: values.section ?? DEFAULT_SECTION,
        width: values.width === undefined ? DEFAULT_WIDTH : toNumber(values.width),
    };

    switch (command) {
        case "set": {
            if (operands.length !== 2) {
                throw new Error(`Expected: progmark set <name> <percent>. ${HINT}`);
            }

            const [name, percent] = operands;

            return { command: "set", name, percent: toNumber(percent), ...options };
        }
        case "add": {
            if (operands.length < 1 || operands.length > 2) {
                throw new Error(`Expected: progmark add <name> [percent]. ${HINT}`);
            }

            const [name, percent] = operands;

            return {
                command: "add",
                name,
                percent: percent === undefined ? DEFAULT_ADD_PERCENT : toNumber(percent),
                ...options,
            };
        }
        default:
            throw new Error(`Unknown command: "${command}". ${HINT}`);
    }
}

/** Reads the arguments with Node's parser, replacing its errors with a clearer prefix. */
function readArguments(args: string[]) {
    try {
        return parseArgs({
            args,
            allowPositionals: true,
            options: {
                file: { type: "string", short: "f" },
                readme: { type: "string", short: "r" },
                section: { type: "string", short: "s" },
                width: { type: "string", short: "w" },
                help: { type: "boolean", short: "h" },
                version: { type: "boolean", short: "v" },
            },
        });
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Invalid arguments: ${error.message}`, { cause: error });
        }

        throw error;
    }
}

/**
 * Converts command line text to a number.
 *
 * Empty or blank text becomes `NaN`: `Number("")` is `0`, which would silently
 * set an entry to 0% when the argument was forgotten.
 */
function toNumber(text: string): number {
    return text.trim() === "" ? NaN : Number(text);
}
