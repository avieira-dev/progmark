<div align="center">
    <h1>progmark</h1>
    <p>A zero-dependency Node.js CLI that generates and updates progress bar tables in your README from a single JSON file.</p>
    <p>
        <img src="https://img.shields.io/badge/version-v0.1.0-4c1?style=flat-square"/>
        <img src="https://img.shields.io/badge/status-in%20development-e36209?style=flat-square"/>
        <img src="https://img.shields.io/badge/language-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white"/>
        <img src="https://img.shields.io/badge/runtime-Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white"/>
        <img src="https://img.shields.io/badge/license-MIT-6e7781?style=flat-square"/>
    </p>
</div>

---

## Overview

**progmark** removes the tedious part of keeping a progress table up to date. Instead of editing bars and percentages by hand, you keep the data in one JSON file and let the tool render the Markdown and rewrite only the section you marked.

> [!IMPORTANT]
> **progmark** is in early development. Features and usage below describe the planned behavior and may not be implemented yet.

---

## Table of Contents

- [Features](#features)
- [Usage](#usage)
- [Development](#development)
- [Project Structure](#project-structure)
- [Roadmap](#roadmap)
- [Author](#author)
- [License](#license)

---

## Features

- **Single Source of Truth** — Progress data lives in one JSON file, never in the README itself
- **Progress Bar Rendering** — Generates `█░` bars of a fixed width from a percentage
- **Aligned Tables** — Computes column widths so the Markdown table stays clean in raw form
- **Safe README Updates** — Rewrites only the named section between markers and leaves the rest untouched
- **Zero Runtime Dependencies** — Built on Node.js built-in modules only
- **Input Validation** — Rejects invalid percentages and bar widths

---

## Usage

> [!NOTE]
> Planned interface. Not available yet.

Mark the section of your README that `progmark` should manage:

```markdown
<!-- PROGRESS:START my-table -->
<!-- PROGRESS:END my-table -->
```

Then update any entry with a single command:

```bash
progmark set "Binary Search Trees" 35
```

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
├── src/
│   ├── files.ts
│   ├── inject.ts
│   ├── render.ts
│   ├── store.ts
│   └── validation.ts
├── test/
│   ├── inject.test.ts
│   ├── render.test.ts
│   └── store.test.ts
├── .gitignore
├── LICENSE
├── package.json
├── package-lock.json
├── README.md
└── tsconfig.json
```

---

## Roadmap

<!-- PROGRESS:START roadmap -->
| Feature                                        | Status                      |
|------------------------------------------------|-----------------------------|
| Project setup (TypeScript, native test runner) | ████████████████████ `100%` |
| Progress bar renderer                          | ████████████████████ `100%` |
| Table renderer with aligned columns            | ████████████████████ `100%` |
| JSON data store                                | ████████████████████ `100%` |
| README section injection with markers          | ████████████████████ `100%` |
| CLI command (`progmark set`)                   | ████████████████████ `100%` |
<!-- PROGRESS:END roadmap -->

---

## Author

**Alexandre Vieira**  
GitHub: [@avieira-dev](https://github.com/avieira-dev)

---

## License

Distributed under the `MIT License`. See the [LICENSE](LICENSE) file for details.