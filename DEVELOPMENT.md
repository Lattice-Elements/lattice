# Developing Lattice

## Publishing the docs

The Docs workflow builds, tests, and deploys the site to GitHub Pages on every push
to `main` or `master`, and on manual dispatch. In the GitHub repository, set
**Settings → Pages → Source** to **GitHub Actions** before the first deployment.

The benchmark charts read the tracked snapshot at `docs/_data/capacity-results.json`,
so new benchmark runs do not change the site until you publish them:

```sh
npm run bench:capacity:publish
```

This summarizes the local results in `benchmark-results/capacity/` and replaces the
snapshot. Review and commit the change. Without the snapshot, `build:docs` warns and
leaves the charts unavailable, and the Docs workflow fails.
