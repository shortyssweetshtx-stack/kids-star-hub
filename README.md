# Kids star hub

A star chart, rewards, games, routines and countdowns for two kids, made to run as a Home Screen app on an iPad.

## Install on the iPad

1. Open the GitHub Pages address of this repository in Safari.
2. Tap Share, then **Add to Home Screen**.
3. Open **Star hub** from the Home Screen. It runs full screen and works offline after the first visit.

Names, birthdays, stars and rewards are typed in on the iPad and saved only on that iPad.

## Files

- `index.html`: the whole app
- `manifest.webmanifest`, `img/`: the app name and icons
- `sw.js`: keeps the app working offline

## Reminders (morning and evening notes)

1. One time: in GitHub, open Settings, Secrets and variables, Actions, New repository secret.
   Name it `VAPID_PRIVATE_KEY` and paste the private key Claude gave you.
2. On each iPad, open Star hub from its Home Screen icon, go to Routine, pick the times and tap
   **Turn on reminders**. Allow notes, then copy the code it shows.
3. The code (after `STARHUB-REMINDER `) is the device's details in base64. Add them to
   `reminders/devices.json` (or send the code to Claude to add).

The "Reminders" GitHub job runs every hour and sends each iPad its note at the hours it chose.
