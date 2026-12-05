LEVEL LEGENDS - setup

FILES
  index.html  the game (website + APK)
  core.js     ALL game/server logic, shared by both hosts below (edit game rules here only)
  worker.js   Cloudflare Worker host (wrangler deploy) - this is what DEF in index.html points to
  server.js   Node host (Render/Railway/VPS). package.json is now "type":"module"

1. SERVER: deploy worker.js (Cloudflare) OR server.js (node server.js). Both now run the same core.js,
   so features no longer differ between hosts.
   Env: ADMIN_KEY = password of account "Jerron" (4+ chars). Node only: DATA_FILE = path on a persistent disk.
2. WEBSITE: push all files, Settings > Pages > deploy from branch main, root.
3. In index.html set DEF to your server (wss://...).
4. APK: Actions > Build APK > Run workflow (workflow file unchanged).
5. Register "Jerron" with your ADMIN_KEY as password. The Admin tab appears only for that account.
