# GoldenHour v4: what to paste where

Replace/create these files in the ROOT of your GitHub repo (same folder as your current index.html):

| File | Action |
|---|---|
| index.html | REPLACE (whole file) |
| styles.css | NEW file |
| fonts.css | NEW file (one very long line: that is normal, paste all of it) |
| data.js | REPLACE |
| shader.js | NEW file |
| landing.js | NEW file |
| app.js | NEW file (your old inline script, upgraded, now its own file) |
| sw.js | REPLACE |
| manifest.json | REPLACE |
| _headers | REPLACE (your old one started with an invisible BOM character that can stop Netlify reading it) |
| server.js | REPLACE (security hardened: see SECURITY_REPORT.md) |
| gemini.js | REPLACE (your Netlify function, hardened the same way. Keep it in the SAME folder it is in now) |

DO NOT TOUCH: package.json (unchanged).

After deploying: open the site once, then hard-refresh (Cmd+Shift+R) so the new service worker takes over.

Edit your team: open landing.js, find `EDIT YOUR TEAM HERE` near the top, and replace the Teammate names/roles.
