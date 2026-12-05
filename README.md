LEVEL LEGENDS - setup

1. SERVER (needed for real online users; GitHub Pages is static and cannot hold accounts)
   Deploy this folder to any free Node host (Render, Railway, Fly, Oracle free VPS).
   Build: npm install   Start: node server.js
   Env vars: ADMIN_KEY = the password of the account "Jerron" (only that password can ever create Jerron)
             DATA_FILE = path on a persistent disk (free tiers wipe files on redeploy; use a disk)
2. WEBSITE: push all files to repo jerronmc/level-legends, Settings > Pages > deploy from branch main, root.
3. In index.html set DEF to your server, e.g. wss://your-app.onrender.com (players can also type it on the login screen).
4. APK: in GitHub click Add file > Create new file, name it .github/workflows/apk.yml and paste apk-workflow.yml.
   Actions > Build APK > Run workflow > download artifact LevelLegends-apk.
5. Register "Jerron" with your ADMIN_KEY as password. The Admin tab appears only for that account.
Same server = same accounts on website and app.
