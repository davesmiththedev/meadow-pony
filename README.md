# Meadow Pony — Cozy iPhone Horse Companion

A sweet, offline-capable Tamagotchi-style horse pet simulator designed for iPhone Home Screen play, featuring interactive care, gentle real-time needs (no permadeath), 10 levels of bond flair, pasture upgrades, and local Backup & Restore.

## Putting It on Her iPhone (Takes ~2 Minutes)

iPhone Safari requires an HTTPS link to install a Home Screen web app (`Add to Home Screen`) with offline support.

### Easiest Option: Netlify Drop (No Account Needed to Start, Free HTTPS)
1. Zip or select this entire `meadow-pony` folder.
2. Open [app.netlify.com/drop](https://app.netlify.com/drop) on a computer and drag the `meadow-pony` folder into the browser.
3. Open the HTTPS link Netlify gives you in **Safari** on her iPhone.
4. Tap the **Share** button (square with upward arrow) → **Add to Home Screen** → **Add**.
5. Launch **Meadow Pony** from her Home Screen! Once opened once, it works even offline.

### Alternative: GitHub Pages (Permanent Free Hosting)
1. Upload the contents of `meadow-pony/` to a GitHub repository (e.g. `meadow-pony`).
2. In **Settings → Pages**, set the branch to `main` and folder to `/ (root)`.
3. Open `https://<username>.github.io/meadow-pony/` in iPhone Safari and choose **Share → Add to Home Screen**.

## Keeping Her Horse Safe (Backup & Restore)
- Every action automatically saves locally to both `localStorage` and `IndexedDB`.
- Tap the **Save & Backup** icon (shield/bookmark icon at top right) anytime to:
  - **Save Backup File (`.json`)** straight to **iPhone Files / iCloud Drive** via the iOS Share Sheet.
  - **Copy a Restore Code** (`PONY1:...`) to paste into Apple Notes or a message.
  - **Restore** cleanly with a safe preview card and one-tap **Undo Last Restore** protection.
