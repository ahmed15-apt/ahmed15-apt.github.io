# AXON Portfolio

Personal portfolio for Ahmed Ibrahim Elodamy. The page keeps the AXON black and lavender style and particle backdrop, and now uses React, TypeScript, Vite, and Tailwind CSS v4 for the interactive components.

## Run locally

```sh
npm install
npm run dev
```

## Publish on GitHub Pages

The included `.github/workflows/deploy-pages.yml` builds and publishes `dist/` on pushes to `main`. Upload the project files to the root of the `ahmed15-apt.github.io` repository, then set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. Push to `main`; the workflow installs dependencies, builds the app, and deploys the result to the user site URL. Vite uses a relative base path for Pages.

The portfolio has About, Projects, Skills, Verified Credentials, and Contact sections. Each project has an Overview / Interactive Diagram tab and a link to open its Archify diagram in a new tab. Component source and examples are in `components/`; the diagrams, profile image, credentials marks, and project artwork are packaged locally under `public/`.


The Liquid Glass hero uses the portfolio's particle canvas as its backdrop, avoiding an external hero image request. The site uses a local macOS-style pointer SVG and DevOps infinity favicon. Three.js loads from jsDelivr. The local workspace could not reach the npm registry during this task; GitHub Actions will install the declared dependencies during its build.
