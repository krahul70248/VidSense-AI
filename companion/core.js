export const DEMO = `1
00:00:10,000 --> 00:00:14,000
Mira: The shipment never reached the station.

2
00:00:20,000 --> 00:00:25,000
Arjun: Someone forged the delivery receipt.

3
00:00:35,000 --> 00:00:40,000
Mira: Forged means someone made a fake receipt to look genuine.

4
00:01:10,000 --> 00:01:15,000
Arjun: The warehouse camera stopped recording at midnight.

5
00:02:10,000 --> 00:02:15,000
Mira: The missing package was hidden inside the clock tower.`;
export const MAX_BYTES = 2_000_000;
const stop = new Set("what why who when where how is was were the a an of in to did does do it and me explain tell about ka ki ke kya hai aur ko se".split(" "));
const tokens = s => new Set((s.normalize("NFC").toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || []).filter(t => !stop.has(t)));
function stamp(s) {
  const m = /^(?:(\d{1,3}):)?(\d{2}):(\d{2})[,.](\d{3})$/.exec(s);
  if (!m || +m[2]>=60 || +m[3]>=60) throw Error("Invalid subtitle timestamp.");
  return ((+(m[1]||0)*3600 + +m[2]*60 + +m[3])*1000 + +m[4]);
}
export function parse(raw) {
  if (typeof raw !== "string" || new TextEncoder().encode(raw).length > MAX_BYTES) throw Error("Subtitles must be under 2 MB.");
  const cues = [];
  for (const block of raw.replace(/^\uFEFF/, "").replace(/\r\n?/g,"\n").trim().split(/\n[ \t]*\n/)) {
    const lines = block.split("\n");
    if (/^(WEBVTT(?:\s|$)|NOTE(?:\s|$)|STYLE$|REGION$)/.test(lines[0])) continue;
    if (!lines[0].includes("-->")) lines.shift();
    const m = /^\s*(\S+)\s+-->\s+(\S+)(?:\s+.*)?$/.exec(lines.shift() || "");
    if (!m) throw Error("Use a valid UTF-8 SRT or WebVTT file.");
    const start=stamp(m[1]), end=stamp(m[2]), text=lines.join(" ").replace(/<[^>]*>/g,"").trim();
    if (end<=start || !text) throw Error("Invalid subtitle cue.");
    cues.push({start,end,text,terms:tokens(text)});
    if (cues.length>20000) throw Error("Too many subtitle cues.");
  }
  if (!cues.length) throw Error("No subtitles found.");
  return cues.sort((a,b)=>a.start-b.start || a.end-b.end);
}
export function search(cues, seconds, query="", limit=6) {
  if (!Number.isFinite(seconds) || seconds<0) return [];
  const eligible=cues.filter(c=>c.end<=seconds*1000);
  if (!query.trim()) return eligible.slice(-limit).reverse();
  const words=tokens(query);
  return eligible.map(c=>({c,score:[...words].filter(t=>c.terms.has(t)).length}))
    .filter(x=>x.score).sort((a,b)=>b.score-a.score || b.c.start-a.c.start).slice(0,limit).map(x=>x.c);
}
export function demoGlossaryAvailable(isDemo, matches, query) {
  return isDemo && /\bforged\b/i.test(query) && matches.some(c=>/\bforged\b/i.test(c.text));
}
export function clock(seconds) {
  if (!Number.isFinite(seconds) || seconds<0) return "--:--:--";
  const s=Math.floor(seconds);
  return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,"0")).join(":");
}
// Executed only in the explicitly authorized tab; no stream, audio, subtitle or page text access.
export function readClock() {
  const videos=[...document.querySelectorAll("video")].filter(v=>v.readyState>0 && !v.seeking && Number.isFinite(v.currentTime) && v.getBoundingClientRect().width>0 && v.getBoundingClientRect().height>0);
  if (videos.length!==1) return null;
  return {seconds:videos[0].currentTime};
}
export function parseClock(value) {
  const m=/^(\d{1,3}):(\d{2}):(\d{2})$/.exec(value.trim());
  if (!m || +m[2]>=60 || +m[3]>=60) throw Error("Use HH:MM:SS, e.g. 00:12:30.");
  return +m[1]*3600 + +m[2]*60 + +m[3];
}
