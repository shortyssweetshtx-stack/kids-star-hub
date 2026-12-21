// Sends the morning and evening reminder notes. A GitHub job runs this every hour; each device in
// devices.json gets a note when its own local hour matches the morning (am) or evening (pm) hour it chose.
// Needs the VAPID_PRIVATE_KEY secret. Run with DRY=1 to see what would be sent without sending.
import webpush from "web-push";
import { readFileSync } from "node:fs";

const PUBLIC_KEY = "BBBJ5eHbrAXkjdRLhYSF9ieYDdwcrU4xyLfEiXM24_Il45tZMZwmcvr60yoT-ku4Q8mTdbK8IVatpubluDJoNFg";
const NOTES = {
  am: { title: "Good morning! ☀️", body: "Time for your morning routine. Finish it to earn a star ⭐", tag: "am" },
  pm: { title: "Evening check-in 🌙", body: "Do your bedtime routine and earn a star ⭐", tag: "pm" },
};
const devices = JSON.parse(readFileSync(new URL("devices.json", import.meta.url)));
const now = process.env.NOW ? new Date(process.env.NOW) : new Date();
const dry = process.env.DRY === "1";
if (!dry) webpush.setVapidDetails("https://shortyssweetshtx-stack.github.io/kids-star-hub/", PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);

let sent = 0;
for (const [i, d] of devices.entries()) {
  const hour = +new Intl.DateTimeFormat("en-US", { timeZone: d.tz || "UTC", hour: "numeric", hourCycle: "h23" }).format(now);
  const which = hour === d.am ? "am" : hour === d.pm ? "pm" : null;
  console.log(`device ${i + 1}: local hour ${hour}, morning ${d.am}, evening ${d.pm} -> ${which || "nothing"}`);
  if (!which || dry) continue;
  try { await webpush.sendNotification({ endpoint: d.endpoint, keys: d.keys }, JSON.stringify({ ...NOTES[which], url: "./#routine" }), { TTL: 3600 }); sent++; }
  catch (e) { console.log(`device ${i + 1}: could not send (${e.statusCode || e.message}). If 404 or 410, this iPad turned reminders off: remove it.`); }
}
console.log(`sent ${sent}`);
