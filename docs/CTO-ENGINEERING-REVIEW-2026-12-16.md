# VidSense AI — Engineering review (2026-12-16)

## Scope and existing assessment
Reviewed the exact main snapshot `8f424c198da07b54d2d034e9eeeba40752662c78` (192 verified blobs), encompassing public PWA, optional companion, Python retrieval pipeline and native adapter. Preserve offline learning and personal data control. Browser speech, model and provider support remain device/environment-dependent. The original baseline passes 64 Node tests (including native adapter), 30 Python unit tests and 10 companion API tests.

## Research and benchmark
MDN documents that CacheStorage.match searches across caches; a scoped cache object is the appropriate isolation mechanism. OWASP ASVS and NIST SSDF support reviewing inputs, limits and regression tests. OpenTelemetry provides future vendor-neutral operational measurements. Accessibility should be evaluated against WCAG 2.2; no certification claimed. Keep static delivery, local recall and optional services rather than requiring a paid provider. Relevant problems: offline release consistency, resource budgets, device availability, data loss, privacy, incorrect AI answers and accessible multilingual learning.

## Confirmed bugs, changes and evidence
- Both offline workers could return a response from another cache rather than the current release. Workers also removed other VidSense caches indiscriminately. Scope each version to its app and URL base, use that cache exclusively, clean only older scoped generations, and return 503 when the offline fallback is missing. Update onboarding to use the same scope/version. Legacy unscoped release caches are intentionally not deleted because their ownership cannot be established.
- PDF extraction could process every later page and even start OCR after extracted text had already exceeded the 1.9 MB output budget. Check each page before extracting the next; preserve page order, notice and optional OCR. Reject oversized streamed chunks before copying into the accumulated request buffer. The per-page PDF parser itself can still allocate memory; production requires a sandboxed process with resource/time limits.
- Four new regression tests fail on baseline and pass on this patch (two worker fixtures and two PDF fixtures); the worker fixture checks scoped activation cleanup and the missing response. Full verified results: Node 66/66, Python 30/30, API 12/12 (including real locally generated PDF and local scanned PDF OCR), Python compilation passed. No network provider calls; mocked AI response only. Browser service-worker behavior is VM-tested, not a real-device test.

## Architecture, security and performance
No package upgrades or new dependency. Separate per-release offline assets, keep the learner's study storage independent, retain token-protected API and conservative output limits. Early termination reduces wasted extraction/OCR on over-budget inputs; no wall-clock throughput claim. No feature removed, no production deploy, no live microphone or audio claim.

## High-value roadmap
| Recommendation | Benefit | Complexity |
|---|---|---|
| Browser and native end-to-end tests for offline upgrades and backup/restore | prevent learning interruption/data loss | medium |
| Dedicated resource-isolated PDF/OCR worker and bounded timeout/concurrency | containment of resource exhaustion | high |
| Source-grounded model quality evaluation and abstention in multiple languages | more trustworthy learning | medium |
| Opt-in privacy-preserving instrumentation and measured latency SLOs | diagnose device/provider failures | medium |
| WCAG 2.2, screen readers and native-language learner review | inclusive learning | medium/high |
| Build provenance, pinned releases, dependency review | more reproducible distribution | medium |

## Remaining limitations
No Chromium binary, live microphone, real provider credential, native SDK build or app-store release validated here. Do not claim production-scale performance, accessibility compliance, all-language voice coverage or complete security. Remote CI and device evaluation remain release gates. Keep learner text private; do not collect speech in test artifacts.

## References
- https://developer.mozilla.org/en-US/docs/Web/API/CacheStorage/match
- https://developer.mozilla.org/en-US/docs/Web/API/CacheStorage/open
- https://owasp.org/www-project-application-security-verification-standard/
- https://csrc.nist.gov/pubs/sp/800/218/final
- https://www.w3.org/TR/WCAG22/
- https://opentelemetry.io/docs/concepts/signals/
