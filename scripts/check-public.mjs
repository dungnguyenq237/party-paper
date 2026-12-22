import { assertCommittedHome, assertLegacyAssetBoundary, verifyPublicArtifact } from './public-artifact.mjs';
assertLegacyAssetBoundary(); assertCommittedHome();
console.log(`[check:public] Verified ${verifyPublicArtifact().size} public files, byte for byte.`);
