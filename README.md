# Salah: personal prayer companion

A phone-first web app (PWA) for tracking salah and sunnah, with adhkar, du'as and the Qur'an.
No accounts, no frameworks, no build step. Everything you track stays on your phone.

## Features
- **Today**: prayer times for your location, live countdown to the next prayer, mark each fard as *In jama'ah / On time / Late / Missed*, browse past days to fill them in.
- **Suggestions**: sunnah suggestions based on the time of day, weekday and Hijri date (Duha window, last third of the night, Monday/Thursday fasts, White Days, Jumu'ah, Arafah…), plus reminders for tomorrow.
- **Sunnah**: daily checklist (rawatib, Witr, Duha, Tahajjud, adhkar, Qur'an, siwak…), with each hadith reference.
- **Du'as & adhkar**: morning, evening, after-salah and everyday du'as with tap-to-count, a tasbeeh counter, and your own personal du'a list.
- **Qur'an**: all 114 surahs (Uthmani text + Sahih International), last-read position and bookmarks. Anything you open once is saved for offline reading.
- **Progress**: streaks, 7-day stats, a 14-day grid, a qada counter, settings, and backup export/import.

Defaults: Muslim World League angles, Shafi'i (standard) Asr. Both can be changed under *Progress → Prayer time calculation*, which also lets you nudge each time by a few minutes to match your masjid.

## Run it on this PC
```powershell
node tools/serve.mjs
```
Then open http://localhost:5173.

## Put it on your phone
Installing it on your phone (with offline use and GPS) needs HTTPS hosting. Free options:
- **GitHub Pages**: push this folder to a GitHub repo, then go to Settings → Pages → deploy from the `main` branch.
- **Netlify / Cloudflare Pages**: connect the repo, or upload the folder. There's no build command, and the publish directory is the root.

Then open the URL on your phone:
- **iPhone (Safari)**: Share → *Add to Home Screen*
- **Android (Chrome)**: ⋮ → *Install app*

## Files
| Path | What |
|---|---|
| `js/praytimes.js` | Astronomical prayer-time calculation |
| `js/sunnah.js` | Sunnah list + suggestion rules |
| `js/adhkar.js` | Adhkar/du'a content (Qur'anic passages are loaded from the API, not typed by hand) |
| `js/quran.js` | Qur'an API client (api.alquran.cloud) |
| `js/store.js` | On-device storage (localStorage) |
| `js/app.js` | Screens, navigation, interactions |
| `sw.js` | Offline cache |
| `tools/make-icons.mjs` | Regenerates the PNG icons |

> Prayer times are calculated, not taken from a masjid timetable. Check them against your local masjid. Du'a texts carry their references. Verify with a trusted teacher if unsure.
