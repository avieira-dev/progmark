/** Result of a validation: whether the value is valid and, if not, the reason. */
export type Verification = [boolean, string];

/**
 * Validates a bar width: it must be an integer from 20 to 100.
 *
 * @returns `true` and an empty message when valid, or `false` and the reason otherwise.
 */
export function verifyWidth(width: number): Verification {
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
export function verifyPercent(percent: number): Verification {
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
