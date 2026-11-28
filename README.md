# Sawasdee Thailand!

Family trip site for Bangkok, Hua Hin and Phuket, 14 to 24 December 2026.

- `index.html`: the whole site (no build step).
- `api/state.js`: shared votes, ticks, budget, wishlist and passport, stored in Upstash Redis.
- `api/upload.js`: family photo uploads to Vercel Blob.

## Live site

https://agentsdr1-hash.github.io/DsouzaDecemberTrip/ (GitHub Pages, from the `gh-pages` branch). On Pages everything saves per device; shared data and photo uploads need the Vercel setup below.

To update the live site: push to `main`, then `git push origin main:gh-pages`.

## Optional: deploy on Vercel for shared data

1. Import this repository in Vercel (Add New, Project). No build settings needed.
2. In the project, open **Storage** and add **Upstash for Redis** (free tier). It sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
3. In **Storage**, add a **Blob** store for photos. It sets `BLOB_READ_WRITE_TOKEN`.
4. In **Settings, Environment Variables**, add `TRIP_CODE` with a family passcode. Anyone can view the site; only people with the code can change shared data or upload photos.
5. Redeploy.

Without steps 2 to 4 the site still works, saving to each device only.
