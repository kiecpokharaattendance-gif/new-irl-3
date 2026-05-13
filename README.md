# 📡 LiveRelay — Camera → Web → Phone / OBS

WebRTC live streaming relay. Connect any camera (Sony NX100, etc.) via capture card → browser → phone/tablet/OBS.

---

## How It Works

```
Sony NX100 / Camera
       ↓ HDMI
  Capture Card (USB)
       ↓
  Your Computer Browser  →  /  (Broadcaster page)
       ↓ WebRTC via this server
  ┌────────────────────────┐
  │  Phone (iOS/Android)   │  → /viewer.html?room=ROOM
  │  OBS Browser Source    │  → /obs.html?room=ROOM
  └────────────────────────┘
```

---

## Deploy to Vercel

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/livestream-relay.git
git push -u origin main
```

### 2. Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo
3. Framework Preset: **Other**
4. Root Directory: `/`
5. Build Command: *(leave empty)*
6. Output Directory: *(leave empty)*
7. Click **Deploy**

> **Important**: Vercel serverless does not support persistent WebSocket connections natively. For production use, deploy to **Railway**, **Render**, or **Fly.io** instead (free tiers available). See below.

---

## Deploy to Railway (Recommended for WebSockets)

```bash
# Install Railway CLI
npm install -g @railway/cli

railway login
railway init
railway up
```

Or connect your GitHub repo at [railway.app](https://railway.app).

---

## Local Development

```bash
npm install
npm run dev
# Open http://localhost:3000
```

---

## Pages

| URL | Purpose |
|-----|---------|
| `/` | Broadcaster — connect camera, start stream |
| `/viewer.html?room=ROOM` | Viewer — open on phone/tablet |
| `/obs.html?room=ROOM` | OBS Browser Source — paste as Browser Source URL |

---

## Setup: Camera → Computer

1. Connect camera HDMI → Capture Card → USB into computer
2. Open `/` in Chrome/Edge on your computer
3. Select the capture card as **Video Source** in the dropdown
4. Set room name (e.g. `sony-cam-1`)
5. Click **▶ Start Broadcast**

## Setup: Phone Viewer

1. Open `/viewer.html?room=sony-cam-1` on phone browser
2. Tap **▶ Play / Unmute**
3. Works on iOS Safari 15+ and Android Chrome

## Setup: OBS (remote)

1. In OBS → Sources → Add → **Browser Source**
2. URL: `https://your-domain.vercel.app/obs.html?room=sony-cam-1`
3. Width: 1920, Height: 1080
4. ✅ Control audio via OBS

---

## Notes

- Uses STUN servers (Google) for NAT traversal — no TURN needed for most networks
- Add a TURN server (e.g. [Metered](https://www.metered.ca/tools/openrelay/)) for strict corporate/firewall networks
- Multiple viewers supported simultaneously
- Auto-reconnects if broadcaster drops
