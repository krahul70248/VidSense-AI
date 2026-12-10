import {Capacitor,CapacitorHttp} from "@capacitor/core";
import {Filesystem,Directory,Encoding} from "@capacitor/filesystem";
import {Share} from "@capacitor/share";
import {Clipboard} from "@capacitor/clipboard";
import {createNativeAdapter} from "./native-core.mjs";
window.VidSenseNative=createNativeAdapter({Capacitor,Filesystem,Directory,Encoding,Share,Clipboard,CapacitorHttp});
