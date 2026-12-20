# Publishing a version

1. Set the same stable version in app.config.json, package.json and package-lock.json. Update CHANGELOG.md, README-FIRST.txt and release-notes/vX.Y.Z.md. The notes file opts this version into automatic publication.
2. Run the repository checks and npm test, review the PR, then merge it into main. A push to main must build successfully **and actually deploy** to GitHub Pages; a PR, a skipped/failed deployment, a tag push or workflow_dispatch alone never publishes.
3. The release job downloads this run’s exact standalone artifact, runs npm test on the checked revision, verifies its recorded revision, app version, SHA-256 checksums and gzip round-trip, then stages a draft against that same commit. Only this job can write repository contents. It verifies uploaded assets before publishing the draft and checks the resulting tag.
4. Check the vX.Y.Z tag commit and the four assets in Releases. A repeat run of the original push can complete its own partial draft; an existing published version is not overwritten. If the version already belongs to a different commit, use a new version instead of moving the tag.

The two direct HTML downloads and the ZIP use the existing htmlapps-best-shot-picker-vX.Y.Z filename prefix. Inside the ZIP, open index.html or index.self-extract.html. SHA256SUMS.txt lists checksums for the two downloads and ZIP.

For a local, non-publishing check, build normally, set EXPECTED_SHA to the checked-out revision, write it to dist/build-revision.txt, set ARTIFACT_DIR to dist, and run node .github/scripts/publish-release.cjs verify (Node, zip and unzip required). Never use the publish command for a local test.
