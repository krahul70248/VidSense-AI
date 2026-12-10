#!/usr/bin/env bash
set -euo pipefail
adb install -r mobile/android/app/build/outputs/apk/debug/app-debug.apk
adb shell am start -W -n in.vidsense.rahulkumar/.MainActivity
for attempt in $(seq 1 20); do
  adb shell uiautomator dump /sdcard/vidsense-window.xml >/dev/null 2>&1 || true
  if adb shell cat /sdcard/vidsense-window.xml 2>/dev/null | grep -q 'VidSense'; then
    echo "PASS Android emulator: installed app and visible VidSense UI"
    adb shell pidof in.vidsense.rahulkumar
    exit 0
  fi
  sleep 2
done
adb shell dumpsys activity activities | tail -80
echo "Native app UI not observed"; exit 1
