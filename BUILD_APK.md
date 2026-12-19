# Building the Mortex ERP APK

The app reads `data/reporting-master.json` (bundled in the APK, works fully offline) and,
when online, syncs a fresh snapshot from `GET <server>/api/erp/snapshot`, which it caches on the device.

## 1. (Optional) Live sync server
Deploy the `server/` folder anywhere with Node 20+ and a MySQL `DATABASE_URL`, then:
    pnpm install && pnpm seed:reporting && pnpm build && pnpm start
Saving `data/REPORTING_MASTER.xlsx` re-imports automatically (REPORTING_MASTER_AUTO_SYNC=false disables).
Skip this step for a standalone APK.

## 2. Build the APK (needs internet + a free Expo account)
    npm install -g eas-cli
    npm install --legacy-peer-deps
    eas login
    # edit eas.json -> EXPO_PUBLIC_API_BASE_URL (your server URL; use "" for standalone)
    eas build -p android --profile apk
EAS prints a download link for the .apk when the cloud build finishes (~10-15 min).

## Refreshing the bundled data
    pnpm import:reporting   # REPORTING_MASTER.xlsx -> data/reporting-master.json
then rebuild.

## Notes
- Entries made in the Entry tab are stored on the device only (not pushed to the server yet).
- Sign-in is not required to view data.

## Alternative: build free on GitHub (no Expo account)
1. Create a GitHub repo and push this project to the `main` branch.
2. Open the repo's Actions tab, choose "Build Android APK", and press Run workflow.
3. When it finishes (about 15 minutes), download `mortex-erp-apk` from the run's Artifacts and install the .apk.
For live sync, add a repository variable named API_BASE_URL with your server URL; leave it unset for standalone.
