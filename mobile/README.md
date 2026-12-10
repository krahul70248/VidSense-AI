# VidSense AI native mobile edition — release candidate

Founder: Rahul Kumar. This is a bundled Capacitor 8 app, not a remote WebView
pointing at the public site. Reading, subtitles, study queues, language data and
the original demos are packaged locally; file backups use the native share
sheet. Optional private AI calls use a user-supplied HTTPS server and access
token with redirects disabled. No provider key is included. No automatic
capture of other apps' screen/audio, subtitles or protected streams.

## Build

- Node 22+, npm; the committed lockfile pins npm dependencies.
- Android: JDK 21, Android SDK 36, Android Studio compatible with AGP 8.13.
- iOS: macOS with Xcode 26+, using Swift Package Manager. Physical deployment
  and App Store/TestFlight require owner-managed signing.

From the repository's `mobile` directory:

```sh
npm ci
npm test
npm run build
npx cap add android
python -m pip install Pillow
python scripts/brand.py android
cd android
./gradlew assembleDebug bundleRelease
```

For iOS on macOS, from `mobile` after building the web bundle:

```sh
npx cap add ios --packagemanager SPM
python -m pip install Pillow
python scripts/brand.py ios
npx cap open ios
```

Generated platform projects are deliberately ignored: they are regenerated
from the pinned dependencies, configuration, branding script and source.
GitHub Actions builds a debug APK, an **unsigned** Android release AAB, and an
unsigned iPhone **simulator** .app archive, when the runners succeed.
Download from the native workflow run's Artifacts section. A simulator archive
cannot be installed on a physical iPhone.

## Physical device QA checklist (not yet executed)

- Android: install trusted debug build using Android Studio/ADB, then open it
  in airplane mode; confirm demo reader, subtitle search, study cards.
- On Android and iPhone: import an authorized TXT, SRT/VTT and small video;
  verify pause/seek, text sizing, language inputs and accessibility.
- Export cards via native share sheet to a private Files location, then
  import on a second device and verify progress and duplicate handling.
- Configure a trusted private HTTPS backend, use its access token and test
  read/explain; confirm no future dialogue appears after rewind, and failure
  leaves local evidence available.
- Check installed-device TTS, model support, and offline behavior; built-in
  browser AI/translation APIs may not be exposed in the native WebView.
- Check orientation changes, back navigation, storage limits and external links.

## Store publishing gates

1. Owner must enroll in Google Play Console and Apple Developer Program,
   establish verified app records and control signing keys, bundle identifiers
   and store accounts. Never put keys in this repository or chat.
2. Android: sign the release AAB using the owner's upload key, test through
   the Play testing track, complete data safety, content rating, privacy and
   listing, then submit for review. Check applicable closed-test requirements.
3. Apple: sign an iOS-device archive with the owner's team and provisioning,
   upload via Xcode/App Store Connect, run TestFlight on physical devices,
   complete app privacy/age-rating disclosures and submit for review.
4. Review required-reason API manifests and actual user data flows (including
   third-party plugins and the configured AI server). The included privacy
   manifest is a starting point, not proof of store approval.

This edition is not currently listed in either store. Native OTT integration
requires official platform cooperation/authorized APIs, not DRM bypass or
capture of other apps. Universal AI coverage cannot be promised: model and
language support, connectivity, and a correctly configured private provider
determine actual behavior.
