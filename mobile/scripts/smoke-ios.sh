#!/usr/bin/env bash
set -euo pipefail
udid="$(xcrun simctl list devices available -j | python -c 'import json,sys; d=json.load(sys.stdin)["devices"]; print(next(x["udid"] for xs in d.values() for x in xs if x["name"].startswith("iPhone") and x.get("isAvailable",True)))')"
xcrun simctl boot "$udid" || true
xcrun simctl bootstatus "$udid" -b
xcrun simctl install "$udid" build-ios/Build/Products/Debug-iphonesimulator/App.app
xcrun simctl launch "$udid" in.vidsense.rahulkumar
sleep 5
xcrun simctl io "$udid" screenshot /tmp/vidsense-ios-smoke.png
test -s /tmp/vidsense-ios-smoke.png
echo "PASS iPhone simulator: installed and launched VidSense AI; screenshot captured"
