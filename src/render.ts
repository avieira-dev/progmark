/**
 * Renders a fixed-width text progress bar.
 *
 * @param percent - Completion percentage, from 0 to 100.
 * @param width - Total bar length in characters, an integer from 20 to 100. Defaults to 20.
 * @returns The bar, made of `█` (filled) and `░` (empty) characters.
 * @throws {Error} If `percent` or `width` is not a number, if `width` is not an integer, or if either value is out of range.
 */
export function renderBar(percent: number, width = 20): string {
    if (Number.isNaN(width)) {
        throw new Error("Width must be a number");
    }

    if (!Number.isInteger(width)) {
        throw new Error("Width must be an integer");
    }

    if (Number.isNaN(percent)) {
        throw new Error("Percent must be a number");
    }

    if (width < 20 || width > 100) {
        throw new Error("Width must be between 20 and 100");
    }

    if (percent < 0 || percent > 100) {
        throw new Error("Percent must be between 0 and 100");
    }

    const filledBlocks = Math.round(percent / 100 * width);
    const unfilledBlocks = width - filledBlocks;

    return "█".repeat(filledBlocks) + "░".repeat(unfilledBlocks);
}