import type { SetCommand } from "./args.js";
import { injectSection } from "./inject.js";
import { renderTable } from "./render.js";
import { loadProgress, saveProgress, setPercent } from "./store.js";

/**
 * Runs `progmark set`: updates one entry and refreshes the table in the README.
 *
 * The operations are ordered so that every error a user can cause (a wrong path,
 * an unknown name, an invalid percent or width, a missing section) happens before
 * anything is written. The README is written first, and only after its markers
 * were checked; the progress file is written last. In those cases both files are
 * left untouched.
 *
 * If saving the progress file fails after the README was written (a disk or
 * permission problem), the README stays one step ahead of the file. Running the
 * same command again fixes it, because the command is idempotent.
 *
 * @param command - The parsed command.
 * @throws {Error} If the progress file or the README does not exist, if the file
 * has an invalid format, if the entry does not exist, if the percent or the width
 * is invalid, or if the section markers are missing or duplicated.
 */
export async function runSet(command: SetCommand): Promise<void> {
    const progress = await loadProgress(command.file);
    const updated = setPercent(progress, command.name, command.percent);
    const table = renderTable(updated.entries, updated.title, command.width);

    await injectSection(command.readme, command.section, table);
    await saveProgress(command.file, updated);
}
