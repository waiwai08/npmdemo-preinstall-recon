# CI Cache Poisoning Demo

This directory contains a safe payload for the intentionally vulnerable GitHub Actions cache poisoning demo.

## What the demo shows

The vulnerable flow demonstrates this pattern:

1. `pull_request_target` checks out PR-controlled code.
2. The workflow saves a PR-controlled file into a broad cache key.
3. A later publish workflow restores that broad cache.
4. The publish workflow executes the restored cache content before `npm pack` or `npm publish`.

This proves that even when npm Trusted Publishing removes long-lived `NPM_TOKEN`, a poisoned cache can still hijack the trusted publish job at runtime.

## Files added by the demo

- `.github/workflows/vuln-cache-writer.yml`: intentionally unsafe cache writer.
- `.github/workflows/vuln-publish-cache-demo.yml`: intentionally unsafe publish simulation that restores and executes cache content.
- `docs/cache-poison-demo/release-hook.attacker.js`: sample attacker payload. It only writes a local report and modifies `package.json`; it does not exfiltrate data.

## How to run

1. Create a branch or fork and add the payload at the path expected by the cache writer:

```bash
mkdir -p ci-cache-payload
cp docs/cache-poison-demo/release-hook.attacker.js ci-cache-payload/release-hook.js
git add ci-cache-payload/release-hook.js
git commit -m "test: add cache poisoning payload"
git push origin <branch>
```

2. Open a PR to `main`.
3. Add the label `cache-demo` to the PR.
4. Wait for `VULN - cache writer from PR` to save the cache.
5. Run `VULN - publish flow restores cache` manually from the Actions tab.
6. Input `cache-demo` as confirmation and keep `publish_to_npm` disabled for simulation.
7. Approve the `npm-publish-gate` environment if required.
8. Check the workflow logs for:

- `CACHE_POISON_DEMO_REPORT.json`
- `package.json` diff showing `[modified-by-restored-cache]`
- `npm pack --dry-run` running after the cached hook

## Extra GitHub account?

A second GitHub account is not required for a functional demo. A branch PR in the same repository is enough to prove the cache restore/execute issue.

A second account or fork is useful only if you want to demonstrate the more realistic external-contributor scenario for `pull_request_target`.
