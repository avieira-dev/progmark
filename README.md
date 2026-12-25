<div align="center">
    <h1>progmark</h1>
    <p>A zero-dependency Node.js CLI that generates and updates progress bar tables in your README from a single JSON file.</p>
    <p>
        <img src="https://img.shields.io/badge/version-v0.1.0-4c1?style=flat-square"/>
        <img src="https://img.shields.io/badge/status-in%20development-e36209?style=flat-square"/>
        <img src="https://img.shields.io/badge/language-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white"/>
        <img src="https://img.shields.io/badge/runtime-Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white"/>
        <img src="https://img.shields.io/badge/license-MIT-6e7781?style=flat-square"/>
        </br>
        <a href="https://github.com/avieira-dev/progmark/actions/workflows/ci.yml"><img src="https://github.com/avieira-dev/progmark/actions/workflows/ci.yml/badge.svg?branch=main"/></a>
    </p>
</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Development](#development)
- [Project Structure](#project-structure)
- [Roadmap](#roadmap)
- [Author](#author)
- [License](#license)

---

## Overview

**progmark** removes the tedious part of keeping a progress table up to date. Instead of editing bars and percentages by hand, you keep the data in one JSON file and let the tool render the Markdown and rewrite only the section you marked.

> [!IMPORTANT]
> **progmark** is in early development and is not published to npm yet. The interface may change before a stable release.

---

## Features

- **Single Source of Truth** — Progress data lives in one JSON file, never in the README itself
- **Progress Bar Rendering** — Generates `█░` bars of a fixed width from a percentage
- **Aligned Tables** — Computes column widths so the Markdown table stays clean in raw form
- **Safe README Updates** — Rewrites only the named section between markers and leaves the rest untouched
- **Fail-Safe Writes** — Validates everything before writing, so a mistake leaves both files untouched
- **Strict Entry Names** — Reports unknown names instead of silently creating new entries
- **Built-in Help** — `--help` lists every command and option, and `--version` shows the installed version
- **Zero Runtime Dependencies** — Built on Node.js built-in modules only
- **Input Validation** — Rejects invalid percentages and bar widths

---

## Installation

> [!NOTE]
> progmark requires **Node.js 22 or newer** and is not published to npm yet.

### 1. Clone and build

```bash
git clone https://github.com/avieira-dev/progmark
cd progmark
npm install
npm run build
```

### 2. Create a global command

```bash
npm link
```

Once linked, `progmark` is available from any directory.

---

## Usage

### 1. Create the progress file

Create a `progress.json` next to your README:

```json
{
  "title": "Feature",
  "entries": [
    { "name": "Parser", "percent": 100 },
    { "name": "Renderer", "percent": 40 }
  ]
}
```

- `title` is the header of the first column.
- `percent` is an integer from 0 to 100.

### 2. Mark the section

Mark the section of your README that `progmark` should manage. Each section has a name (letters, numbers, hyphens and underscores), so a document can hold several tables:

```markdown
<!-- PROGRESS:START my-table -->
<!-- PROGRESS:END my-table -->
```

### 3. Update an entry

```bash
progmark set "Renderer" 65 --section my-table
```

The progress file is updated and the table is rendered between the markers:

```markdown
| Feature  | Status                      |
|----------|-----------------------------|
| Parser   | ████████████████████ `100%` |
| Renderer | █████████████░░░░░░░ `65%`  |
```

### Options

| Option      | Short | Default         | Description                                   |
|-------------|-------|-----------------|-----------------------------------------------|
| `--file`    | `-f`  | `progress.json` | Progress file to read and update              |
| `--readme`  | `-r`  | `README.md`     | Markdown file that holds the section          |
| `--section` | `-s`  | `roadmap`       | Name of the section that holds the table      |
| `--width`   | `-w`  | `20`            | Bar length in characters (integer, 20 to 100) |
| `--help`    | `-h`  | —               | Show the help and exit                        |
| `--version` | `-v`  | —               | Show the version and exit                     |

### Help and version

```bash
progmark --help
progmark --version
```

`--help` and `--version` work anywhere in the command, so `progmark set --help` shows the help instead of running the command.

### Errors

Errors are printed to stderr as `progmark: <message>` and the command exits with code `1`. Mistakes in the command itself (a missing command, an unknown command, missing arguments) point to `progmark --help`.

Everything is validated before anything is written, so when you mistype an entry name, use an invalid percentage or point to a missing section, neither file is modified.

Entry names must match exactly, including case. To add an entry, edit the JSON file.

---

## Development

`progmark` has no runtime dependencies. TypeScript and the Node.js type declarations are used only during development. **Node.js 22 or newer** is required.

```bash
git clone https://github.com/avieira-dev/progmark
cd progmark
npm install
```

Compile the project:

```bash
npm run build
```

Build and run the test suite:

```bash
npm test
```

---

## Project Structure

```text
progmark/
├── .github/
│   └── workflows/
│       └── ci.yml
├── src/
│   ├── args.ts
│   ├── cli.ts
│   ├── commands.ts
│   ├── files.ts
│   ├── help.ts
│   ├── inject.ts
│   ├── main.ts
│   ├── render.ts
│   ├── store.ts
│   ├── validation.ts
│   └── version.ts
├── test/
│   ├── args.test.ts
│   ├── cli.test.ts
│   ├── commands.test.ts
│   ├── help.test.ts
│   ├── helpers.ts
│   ├── inject.test.ts
│   ├── main.test.ts
│   ├── render.test.ts
│   ├── store.test.ts
│   └── version.test.ts
├── .gitignore
├── LICENSE
├── package.json
├── package-lock.json
├── progress.json
├── README.md
└── tsconfig.json
```

---

## Roadmap

<!-- PROGRESS:START roadmap -->
| Feature                                             | Status                      |
|-----------------------------------------------------|-----------------------------|
| Project setup (TypeScript, native test runner)      | ████████████████████ `100%` |
| Progress bar renderer                               | ████████████████████ `100%` |
| Table renderer with aligned columns                 | ████████████████████ `100%` |
| JSON data store                                     | ████████████████████ `100%` |
| README section injection with markers               | ████████████████████ `100%` |
| CLI command (`progmark set`)                        | ████████████████████ `100%` |
| CI with GitHub Actions                              | ████████████████████ `100%` |
| Help and version flags                              | ████████████████████ `100%` |
| Command to add entries                              | ░░░░░░░░░░░░░░░░░░░░ `0%`   |
| Hardening (duplicates, atomic writes, line endings) | ░░░░░░░░░░░░░░░░░░░░ `0%`   |
| Release v1.0.0                                      | ░░░░░░░░░░░░░░░░░░░░ `0%`   |
<!-- PROGRESS:END roadmap -->

---

## Author

**Alexandre Vieira**  
GitHub: [@avieira-dev](https://github.com/avieira-dev)

---

## License

Distributed under the `MIT License`. See the [LICENSE](LICENSE) file for details.