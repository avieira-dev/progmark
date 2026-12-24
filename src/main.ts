#!/usr/bin/env node
import { run } from "./cli.js";

// Entry point: the only file that talks to the process (arguments, output and exit code).
// It has no logic of its own and runs as soon as it is loaded, so tests start it in a
// separate process instead of importing it. Everything else lives in cli.ts.

try {
    console.log(await run(process.argv.slice(2)));
} catch (error) {
    console.error(`progmark: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
}
