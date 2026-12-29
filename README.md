# RTLauncher Website

Website for [RTLauncher](https://github.com/RTLauncher/android), hosted on GitHub Pages at [starexx.live](https://starexx.live).

## Local Development

Requires Node.js 22+ and npm.

```sh
npm ci
npm run dev
```

To type-check and create a production build:

```sh
npm run lint
npm run build
npm run preview
```

## Content

Site copy, docs guides, FAQ entries, and repository links live in [`strings.json`](strings.json). Releases and commits are fetched directly from the public GitHub API for `RTLauncher/android`.

## Deployment

Pushing to `main` (or triggering the workflow manually) runs `.github/workflows/deploy.yml`, builds `dist/`, and publishes to GitHub Pages with the custom domain configured via `public/CNAME` (`starexx.live`).

## License

This website is licensed under the [MIT License](LICENSE).

