import { buildPublicArtifact } from './scripts/public-artifact.mjs';

// Compatibility with the current Render command: npm test builds every generated page,
// then Render copies index.html, styles.css, app.js, core.js and assets/ into dist.
buildPublicArtifact({ seoOnly: true });
