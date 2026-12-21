/** Length of the longest label, `100%`. Relies on percent being an integer. */
const LABEL_WIDTH = 6;

/** Result of a validation: whether the value is valid and, if not, the reason. */
type Verification = [boolean, string];

/** A row of the progress table. */
export interface ProgressEntry {
    name: string;
    percent: number;
}

/**
 * Renders a fixed-width text progress bar.
 *
 * @param percent - Completion percentage, an integer from 0 to 100.
 * @param width - Total bar length in characters, an integer from 20 to 100. Defaults to 20.
 * @returns The bar, made of `█` (filled) and `░` (empty) characters.
 * @throws {Error} If `percent` or `width` is not a number, is not an integer, or is out of range.
 */
export function renderBar(percent: number, width = 20): string {
    const [valid, errorMessage] = argumentVerification(percent, width);

    if (!valid) {
        throw new Error(errorMessage);
    }

    const filledBlocks = Math.round(percent / 100 * width);
    const unfilledBlocks = width - filledBlocks;

    return "█".repeat(filledBlocks) + "░".repeat(unfilledBlocks);
}

/**
 * Renders the status cell of a progress table: a progress bar followed by its percentage label.
 *
 * The label is wrapped in backticks and padded with spaces to a fixed width,
 * so every cell has the same length regardless of the percentage.
 *
 * @param percent - Completion percentage, an integer from 0 to 100.
 * @param width - Total bar length in characters, an integer from 20 to 100. Defaults to 20.
 * @returns The bar, one space and the padded label.
 * @throws {Error} Same conditions as {@link renderBar}.
 */
export function renderStatus(percent: number, width = 20): string {
    const progressBar = renderBar(percent, width);
    const label = `\`${percent}%\``;
    const paddedLabel = label.padEnd(LABEL_WIDTH);

    return progressBar + " " + paddedLabel;
}

/**
 * Renders a Markdown progress table with aligned columns.
 *
 * The name column is as wide as the longest name (or the title, if longer),
 * and the status column has a fixed width, so every line has the same length.
 *
 * @param entries - Rows of the table, in display order.
 * @param title - Header of the name column. Defaults to "Feature".
 * @param width - Progress bar length in characters, an integer from 20 to 100. Defaults to 20.
 * @returns The table as a single string, with lines separated by `\n`.
 * @throws {Error} If `width` is not a number, is not an integer, or is out of range,
 * even when there are no entries. Any invalid entry throws the same errors as {@link renderStatus}.
 */
export function renderTable(entries: ProgressEntry[], title = "Feature", width = 20): string {
    const [validWidth, widthError] = verifyWidth(width);

    if (!validWidth) {
        throw new Error(widthError);
    }

    const nameWidth = Math.max(title.length, ...entries.map((entry) => entry.name.length));
    const statusWidth = width + 1 + LABEL_WIDTH;

    const header = `| ${title.padEnd(nameWidth)} | ${"Status".padEnd(statusWidth)} |`;
    const separator = `|${"-".repeat(nameWidth + 2)}|${"-".repeat(statusWidth + 2)}|`;
    const rows = entries.map(
        (entry) => `| ${entry.name.padEnd(nameWidth)} | ${renderStatus(entry.percent, width)} |`,
    );

    return [header, separator, ...rows].join("\n");
}

/**
 * Validates the arguments shared by the rendering functions.
 *
 * The width is checked first, then the percent. Within each parameter, the
 * type (number, integer) is reported before the range.
 *
 * @returns The first failed verification, or the percent verification when the width is valid.
 */
function argumentVerification(percent: number, width: number): Verification {
    const widthVerification = verifyWidth(width);

    if (!widthVerification[0]) {
        return widthVerification;
    }

    return verifyPercent(percent);
}

/**
 * Validates a bar width: it must be an integer from 20 to 100.
 *
 * @returns `true` and an empty message when valid, or `false` and the reason otherwise.
 */
function verifyWidth(width: number): Verification {
    if (Number.isNaN(width)) {
        return [
            false,
            "Width must be a number"
        ];
    }

    if (!Number.isInteger(width)) {
        return [
            false,
            "Width must be an integer"
        ];
    }

    if (width < 20 || width > 100) {
        return [
            false,
            "Width must be between 20 and 100"
        ];
    }

    return [
        true,
        ""
    ];
}

/**
 * Validates a completion percentage: it must be an integer from 0 to 100.
 *
 * @returns `true` and an empty message when valid, or `false` and the reason otherwise.
 */
function verifyPercent(percent: number): Verification {
    if (Number.isNaN(percent)) {
        return [
            false,
            "Percent must be a number"
        ];
    }

    if (!Number.isInteger(percent)) {
        return [
            false,
            "Percent must be an integer"
        ];
    }

    if (percent < 0 || percent > 100) {
        return [
            false,
            "Percent must be between 0 and 100"
        ];
    }

    return [
        true,
        ""
    ];
}
