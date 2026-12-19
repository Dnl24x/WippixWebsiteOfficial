# Wippix Website

Official website for **Wippix Desktop** (Liquid-Glass Windows 10/11 Skin — Beta) and the upcoming **Wippix Launcher**.

## Included Screenshots (root folder)

- `full-desktop.jpg` — Full desktop with top menu bar, dynamic pill, widgets, and floating glass dock
- `wippix-intelligence.jpg` — Wippix Intelligence (On-Device) command bar & Liquid Glass desktop icons
- `settings.jpg` — Liquid Glass Settings (Dark/Light Glass, Accent Colours, Glass refraction, Liquid Glass icons, UI sound effects)
- `setup-personalize.jpg` — Guided 4-step Wippix Setup wizard ("Make it yours.")
- `setup-welcome.jpg` — Wippix Setup welcome & automatic migration of desktop icons, pinned apps, wallpaper, and profile
- `lock-screen.jpg` — Custom lock screen with liquid-glass clock & Notification Centre
- `control-centre.jpg` — Liquid-glass Control Centre (Wi-Fi, Bluetooth, Media, Focus, Display & Sound sliders, Mission Control)
- `widgets.jpg` — Desktop widgets (Calendar, Weather, Reminders) & top menu bar
- `context-menu.jpg` — Redesigned right-click context menu with Stacks, Arrange Icons, and Widgets toggle
- `lock-clock.jpg` — Close-up of the liquid-glass lock screen clock and Notification Centre

## Live GitHub Releases

`script.js` automatically fetches the latest release (including Beta / pre-releases) from:

`https://github.com/Dnl24x/WippixDesktop/releases`

It displays the latest version tag, release date, file size, download count, and release notes, and links the Download buttons directly to the latest Windows setup file (with automatic fallback to the Releases page).

## Publishing Online (Free)

### Option 1: GitHub Pages (Easiest)
1. Create a new repository on GitHub (e.g. `WippixWebsite`).
2. Upload all files from the `wippix-website` folder (no subfolders needed — `Ctrl+A` and upload!).
3. Go to **Settings → Pages → Build and deployment → Source: Deploy from a branch** (`main` / `/root`).
4. Your site will be live at `https://<your-username>.github.io/WippixWebsite/`.

### Option 2: Cloudflare Pages / Netlify
1. Drag and drop the `wippix-website` folder into **Cloudflare Pages** or **Netlify Drop** (no build step required).
2. Connect a custom domain whenever you're ready.
