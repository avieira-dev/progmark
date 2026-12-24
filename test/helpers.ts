import type { TestContext } from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Creates a temporary directory that is removed when the test ends,
 * whether it passes or fails.
 *
 * @param t - The test context, used to register the cleanup.
 * @returns The path of the new directory.
 */
export async function createTempDirectory(t: TestContext): Promise<string> {
    const directory = await mkdtemp(join(tmpdir(), "progmark-"));

    t.after(() => rm(directory, { recursive: true, force: true }));

    return directory;
}
