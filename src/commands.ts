import type { AddCommand, SetCommand, TableOptions } from "./args.js";
import { injectSection } from "./inject.js";
import { renderTable } from "./render.js";
import { addEntry, loadProgress, saveProgress, setPercent, type ProgressData } from "./store.js";

/**
 * Runs `progmark set`: updates one entry and refreshes the table in the README.
 *
 * @param command - The parsed command.
 * @throws {Error} If the progress file or the README does not exist, if the file
 * has an invalid format, if the entry does not exist, if the percent or the width
 * is invalid, or if the section markers are missing or duplicated.
 */
export async function runSet(command: SetCommand): Promise<void> {
    await updateProgress(command, (progress) => setPercent(progress, command.name, command.percent));
}

/**
 * Runs `progmark add`: appends a new entry and refreshes the table in the README.
 *
 * Unlike `set`, running it twice with the same name fails the second time,
 * because the entry already exists, and leaves both files untouched.
 *
 * @param command - The parsed command.
 * @throws {Error} If the progress file or the README does not exist, if the file
 * has an invalid format, if the name is invalid or already exists, if the percent
 * or the width is invalid, or if the section markers are missing or duplicated.
 */
export async function runAdd(command: AddCommand): Promise<void> {
    await updateProgress(command, (progress) => addEntry(progress, command.name, command.percent));
}

/**
 * Loads the progress file, applies a change, and writes the result to the
 * progress file and to the table in the README.
 *
 * The operations are ordered so that every error a user can cause (a wrong path,
 * an invalid or unknown name, an invalid percent or width, a missing section)
 * happens before anything is written. The README is written first, and only after
 * its markers were checked; the progress file is written last. In those cases both
 * files were left untouched.
 *
 * If saving the progress file fails after the README was written (a disk or
 * permission problem), the README stays one step ahead of the file. Running the
 * same command again fixes it, because the change is computed again from the
 * progress file, which does not have it yet.
 *
 * @param options - Where the files are and how the table is rendered.
 * @param change - Computes the new data from the current data. It must not modify
 * its argument, and it may throw to reject the change.
 */
async function updateProgress(
    options: TableOptions,
    change: (progress: ProgressData) => ProgressData,
): Promise<void> {
    const progress = await loadProgress(options.file);
    const updated = change(progress);
    const table = renderTable(updated.entries, updated.title, options.width);

    await injectSection(options.readme, options.section, table);
    await saveProgress(options.file, updated);
}
