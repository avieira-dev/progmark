import { parseCommand } from "./args.js";
import { runAdd, runSet } from "./commands.js";
import { helpText } from "./help.js";
import { readVersion } from "./version.js";

/**
 * Runs the command line program for the given arguments.
 *
 * Errors are not caught here: they propagate to the entry point, which decides
 * how to show them and which exit code to use. This keeps the function free of
 * any dependency on the terminal, so it can be tested like any other.
 *
 * @param args - The arguments after the program name, for example `["set", "Deque", "100"]`.
 * @returns The text to print: the help, the version, or a message describing what changed.
 * @throws {Error} If the arguments are invalid, or for any reason listed in {@link runSet} and {@link runAdd}.
 */
export async function run(args: string[]): Promise<string> {
    const command = parseCommand(args);

    switch (command.command) {
        case "help":
            return helpText();
        case "version":
            return readVersion();
        case "set":
            await runSet(command);

            return `Set "${command.name}" to ${command.percent}% in ${command.file} and ${command.readme}`;
        case "add":
            await runAdd(command);

            return `Added "${command.name}" at ${command.percent}% in ${command.file} and ${command.readme}`;
    }
}
