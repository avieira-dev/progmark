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
 * Validates the arguments shared by the rendering functions.
 *
 * Checks run in order, so the type of each value (number, integer) is
 * reported before its range.
 *
 * @returns A tuple: `true` and an empty message when both values are valid,
 * or `false` and the reason otherwise.
 */
function argumentVerification(percent: number, width: number): [boolean, string] {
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

    if (width < 20 || width > 100) {
        return [ 
            false,
            "Width must be between 20 and 100"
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