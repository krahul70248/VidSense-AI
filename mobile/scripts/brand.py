"""Apply the existing VidSense icon and iOS privacy manifest to generated shells."""
import json
import plistlib
import sys
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
icon = Image.open(root.parent / "public-web/icon-512.png").convert("RGBA")
sizes = {"mdpi":48,"hdpi":72,"xhdpi":96,"xxhdpi":144,"xxxhdpi":192}
if sys.argv[1] == "android":
    manifest=root/"android/app/src/main/AndroidManifest.xml"
    manifest.write_text(manifest.read_text().replace('android:allowBackup="true"','android:allowBackup="false" android:usesCleartextTraffic="false"'))

    paths=root/"android/app/src/main/res/xml/file_paths.xml"
    paths.write_text('<paths xmlns:android="http://schemas.android.com/apk/res/android"><cache-path name="vidsense_exports" path="vidsense-exports/" /></paths>\n')
    for density,size in sizes.items():
        directory=root/"android/app/src/main/res"/f"mipmap-{density}"
        for name in ["ic_launcher.png","ic_launcher_round.png"]:
            if (directory/name).exists():
                icon.resize((size,size),Image.Resampling.LANCZOS).save(directory/name)
        foreground=directory/"ic_launcher_foreground.png"
        if foreground.exists():
            canvas=Image.new("RGBA",(int(size*2.25),int(size*2.25)))
            art=icon.resize((size,size),Image.Resampling.LANCZOS)
            canvas.alpha_composite(art,((canvas.width-size)//2,(canvas.height-size)//2))
            canvas.save(foreground)
elif sys.argv[1] == "ios":
    directory=root/"ios/App/App/Assets.xcassets/AppIcon.appiconset"
    data=json.loads((directory/"Contents.json").read_text())
    for image in data["images"]:
        filename=image.get("filename")
        if not filename: continue
        size=int(float(image["size"].split("x")[0])*float(image.get("scale","1x").rstrip("x")))
        canvas=Image.new("RGB",(size,size),(12,17,29))
        art=icon.resize((size,size),Image.Resampling.LANCZOS)
        canvas.paste(art,(0,0),art)
        canvas.save(directory/filename)
    manifest=root/"ios/App/App/PrivacyInfo.xcprivacy"
    manifest.write_bytes(plistlib.dumps({"NSPrivacyTracking":False,"NSPrivacyTrackingDomains":[],"NSPrivacyCollectedDataTypes":[],"NSPrivacyAccessedAPITypes":[{"NSPrivacyAccessedAPIType":"NSPrivacyAccessedAPICategoryFileTimestamp","NSPrivacyAccessedAPITypeReasons":["C617.1"]}]}))
    project=root/"ios/App/App.xcodeproj/project.pbxproj"
    text=project.read_text()
    if "PrivacyInfo.xcprivacy in Resources" not in text:
        build_id="ABCDEF0123456789ABCDEF01"
        file_id="ABCDEF0123456789ABCDEF02"
        anchors=[
            ("/* Begin PBXBuildFile section */",f"/* Begin PBXBuildFile section */\n\t\t{build_id} /* PrivacyInfo.xcprivacy in Resources */ = {{isa = PBXBuildFile; fileRef = {file_id} /* PrivacyInfo.xcprivacy */; }};"),
            ("/* Begin PBXFileReference section */",f"/* Begin PBXFileReference section */\n\t\t{file_id} /* PrivacyInfo.xcprivacy */ = {{isa = PBXFileReference; lastKnownFileType = text.xml; path = PrivacyInfo.xcprivacy; sourceTree = \"<group>\"; }};"),
            ("504EC30E1FED79650016851F /* Assets.xcassets */,",f"{file_id} /* PrivacyInfo.xcprivacy */,\n\t\t\t\t504EC30E1FED79650016851F /* Assets.xcassets */,"),
            ("504EC30F1FED79650016851F /* Assets.xcassets in Resources */,",f"{build_id} /* PrivacyInfo.xcprivacy in Resources */,\n\t\t\t\t504EC30F1FED79650016851F /* Assets.xcassets in Resources */,"),
        ]
        for old,new in anchors:
            if text.count(old)!=1: raise RuntimeError("Unexpected Xcode project template: "+old)
            text=text.replace(old,new)
        project.write_text(text)
else:
    raise SystemExit("Specify android or ios")
