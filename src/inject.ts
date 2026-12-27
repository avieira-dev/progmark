import { readTextFile, writeTextFile } from "./files.js";

/** Section names are limited to characters that cannot break a marker comment. */
const NAME_PATTERN = /^[\w-]+$/;

/**
 * Replaces the content of a named section of a Markdown document.
 *
 * A section is delimited by two HTML comments, which GitHub does not render:
 * `<!-- PROGRESS:START name -->` and `<!-- PROGRESS:END name -->`. Only the
 * text between them changes, and everything else is kept as is. Applying the
 * same content twice gives the same result as applying it once.
 *
 * Markers are matched exactly, including spaces, and only the ones with the
 * given name are considered, so markers with other names (such as examples
 * in documentation) are ignored.
 *
 * The new section uses the line ending of the document, read from what follows
 * the start marker: CRLF when the marker is followed by CRLF, and LF otherwise.
 * Line breaks inside the new content are converted to match, so a document never
 * ends up with mixed line endings in the section.
 *
 * @param markdown - The full text of the document.
 * @param name - Name of the section: letters, numbers, hyphens and underscores.
 * @param content - New content of the section, which may span several lines.
 * @returns The document with the section content replaced.
 * @throws {Error} If the name is invalid, if the start or end marker is missing
 * (an end marker before the start does not count), or if the section is defined more than once.
 */
export function replaceSection(markdown: string, name: string, content: string): string {
    if (!NAME_PATTERN.test(name)) {
        throw new Error("Section name must contain only letters, numbers, hyphens and underscores");
    }

    const start = `<!-- PROGRESS:START ${name} -->`;
    const end = `<!-- PROGRESS:END ${name} -->`;

    const startIndex = markdown.indexOf(start);

    if (startIndex === -1) {
        throw new Error(`Start marker not found for section "${name}"`);
    }

    if (markdown.lastIndexOf(start) !== startIndex) {
        throw new Error(`Section "${name}" is defined more than once`);
    }

    const contentStart = startIndex + start.length;
    const endIndex = markdown.indexOf(end, contentStart);

    if (endIndex === -1) {
        throw new Error(`End marker not found for section "${name}"`);
    }

    const lineEnding = markdown.startsWith("\r\n", contentStart) ? "\r\n" : "\n";
    const body = content.split(/\r?\n/).join(lineEnding);

    return markdown.slice(0, contentStart) + lineEnding + body + lineEnding + markdown.slice(endIndex);
}

/**
 * Replaces the content of a named section of a Markdown file on disk.
 *
 * The file is read and the new text is computed before anything is written,
 * so when the section cannot be replaced the file is left untouched. The file is
 * then replaced atomically (see {@link writeTextFile}), so a failure while writing
 * never leaves it half-written.
 *
 * @param path - Location of the Markdown file.
 * @param name - Name of the section: letters, numbers, hyphens and underscores.
 * @param content - New content of the section, which may span several lines.
 * @throws {Error} If the file does not exist, or for any of the reasons
 * listed in {@link replaceSection}. Any other read or write failure
 * (for example, missing permission) is rethrown unchanged.
 */
export async function injectSection(path: string, name: string, content: string): Promise<void> {
    const markdown = await readTextFile(path, "Markdown file");
    const updated = replaceSection(markdown, name, content);

    await writeTextFile(path, updated);
}
