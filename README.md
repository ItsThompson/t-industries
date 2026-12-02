<div align="center">
<pre>
  _          _           _           _        _           
 | |        (_)         | |         | |      (_)          
 | |_ ______ _ _ __   __| |_   _ ___| |_ _ __ _  ___  ___ 
 | __|______| | '_ \ / _` | | | / __| __| '__| |/ _ \/ __|
 | |_       | | | | | (_| | |_| \__ \ |_| |  | |  __/\__ \
  \__|      |_|_| |_|\__,_|\__,_|___/\__|_|  |_|\___||___/

-----------------------------------------------------------------------------------------
Personal portfolio website built with SvelteKit, TypeScript, and Tailwind CSS.

</pre>

![GitHub top language](https://img.shields.io/github/languages/top/ItsThompson/t-industries)
![GitHub last commit (branch)](https://img.shields.io/github/last-commit/ItsThompson/t-industries/main)
![GitHub code size in bytes](https://img.shields.io/github/languages/code-size/ItsThompson/t-industries)

</div>

## Introduction

This is the source code for [t-industri.es](https://t-industri.es), my personal website for sharing my work, projects, and current interests. It includes an interactive experience timeline, illustrated maps of places I've lived, and an ethos board that explores my personal principles. Built with SvelteKit, TypeScript, and Tailwind CSS, the site deploys to GitHub Pages through GitHub Actions.

## Tech Stack

- **Framework:** SvelteKit
- **Language:** TypeScript
- **Styling:** Tailwind CSS + PostCSS
- **Testing:** Vitest + Testing Library + Playwright
- **Deployment:** GitHub Pages (via GitHub Actions)
- **Backend:** Google Sheets API (read-only, for dynamic content)

## Usage

### Getting Started

1. Clone the repository
```bash
git clone git@github.com:ItsThompson/t-industries.git
cd t-industries
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev
```

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run check` | Run svelte-check type checking |
| `npm run test` | Run unit tests |
| `npm run test:e2e` | Build and run Chromium tests at desktop and mobile widths |
| `npm run test:watch` | Run tests in watch mode |

### Browser Tests

Install Chromium before the first browser test run:

```bash
npx playwright install chromium
```

Run `npm run test:e2e` to test a fresh production build. The tests cover native keyboard navigation, color contrast, and shared map assets. CI installs Chromium and runs these tests automatically.

### Building for Production

```bash
npm run build
```

The static output will be in the `build/` directory, ready for deployment.
