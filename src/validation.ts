/** Result of a validation: whether the value is valid and, if not, the reason. */
export type Verification = [boolean, string];

/** Characters that would break a row of the Markdown table: the column separator and line breaks. */
const TABLE_BREAKING_CHARACTERS = /[|\r\n]/;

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

/**
 * Validates the name of a progress entry.
 *
 * The rules are checked in this order:
 * 1. The name cannot be empty or made only of whitespace.
 * 2. The name cannot start or end with whitespace. It is rejected instead of
 *    trimmed, so a later `progmark set` with the name as typed always finds it.
 * 3. The name cannot contain a line break or the `|` character, which would
 *    break a row of the Markdown table.
 *
 * @returns `true` and an empty message when valid, or `false` and the reason otherwise.
 */
export function verifyName(name: string): Verification {
    if (name.trim() === "") {
        return [
            false,
            "Entry name cannot be empty"
        ];
    }

    if (name !== name.trim()) {
        return [
            false,
            "Entry name cannot start or end with whitespace"
        ];
    }

    if (TABLE_BREAKING_CHARACTERS.test(name)) {
        return [
            false,
            'Entry name cannot contain line breaks or "|"'
        ];
    }

    return [
        true,
        ""
    ];
}
