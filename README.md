# 🎬 Bongotoons — African Streaming Platform

> **Born in Bongo. Built for the World.**

A full-stack video streaming web application — Africa's Netflix/Showmax, focused on Bongo movies, cartoons, and animations. Built with React + Vite frontend and Appwrite as the backend.

---

## 🌐 Live Demo

Run locally with demo videos from Google's public sample library — **no Appwrite setup needed to explore the UI**.

---

## 📂 Project Structure

```
BongotoonsApp/
├── public/
│   └── logo.png                  # Bongotoons logo (transparent PNG)
├── src/
│   ├── components/
│   │   ├── AnimatedBg.jsx        # Canvas-based animated background
│   │   ├── Navbar.jsx            # Responsive navigation with profile menu
│   │   ├── ProtectedRoute.jsx    # Auth guard + Footer component
│   │   └── VideoCard.jsx         # Video thumbnail card component
│   ├── context/
│   │   └── AuthContext.jsx       # Global auth state (login/logout/register)
│   ├── lib/
│   │   └── appwrite.js           # Appwrite client, services + demo data
│   ├── pages/
│   │   ├── Landing.jsx           # Public homepage with hero + features
│   │   ├── Auth.jsx              # Login & Signup pages
│   │   ├── Dashboard.jsx         # Main content browsing page
│   │   ├── Watch.jsx             # Video player + comments + related
│   │   ├── Upload.jsx            # Creator upload studio (drag & drop)
│   │   └── Pages.jsx             # Subscription + Guide + Profile pages
│   ├── App.jsx                   # Routes configuration
│   ├── index.css                 # Global styles, CSS variables, animations
│   └── main.jsx                  # React entry point
├── .env.example                  # Environment variables template
├── index.html                    # Root HTML
├── package.json
├── vite.config.js
└── README.md
```

---

## 🚀 Quick Start (No Appwrite needed for demo)

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev

# 3. Open http://localhost:3000
```

The app runs in **demo mode** with 6 sample videos (Big Buck Bunny, Elephant's Dream, etc.) automatically loaded from Google's public CDN — no backend config needed.

---

## ⚙️ Full Setup with Appwrite (Production Mode)

### Step 1 — Create Appwrite Account
1. Go to [cloud.appwrite.io](https://cloud.appwrite.io) — free tier available
2. Create a new project (e.g. "Bongotoons")
3. Copy your **Project ID** (shown in project settings)

### Step 2 — Create Database
In Appwrite Console → Databases → Create Database:
- **Database ID:** `bongotoons_db`

### Step 3 — Create Collections

**Collection: `videos`**
| Attribute | Type | Required | Default |
|---|---|---|---|
| title | String(200) | ✓ | — |
| description | String(2000) | — | — |
| genre | String(50) | ✓ | — |
| video_file_id | String(50) | ✓ | — |
| thumbnail_id | String(50) | — | — |
| uploader_id | String(50) | ✓ | — |
| uploader_name | String(100) | — | — |
| duration | Integer | — | 0 |
| views | Integer | — | 0 |
| likes | Integer | — | 0 |
| is_premium | Boolean | — | false |
| status | String(20) | — | approved |
| created_at | String(50) | — | — |

**Collection: `user_profiles`**
| Attribute | Type | Required |
|---|---|---|
| user_id | String(50) | ✓ |
| username | String(100) | ✓ |
| email | String(200) | ✓ |
| subscription_tier | String(20) | — |
| watch_count | Integer | — |
| last_watch_date | String(30) | — |
| bio | String(500) | — |
| joined_at | String(50) | — |

**Collection: `comments`**
| Attribute | Type | Required |
|---|---|---|
| video_id | String(50) | ✓ |
| user_id | String(50) | ✓ |
| username | String(100) | ✓ |
| content | String(1000) | ✓ |
| created_at | String(50) | — |

### Step 4 — Create Storage Buckets
- **`videos_bucket`** — Max file size: 1GB, allowed: video/*
- **`thumbnails_bucket`** — Max file size: 5MB, allowed: image/*

For both buckets, set permissions:
- Read: `role:all` (or `users` for login-only)
- Create/Update/Delete: `users`

### Step 5 — Configure Environment
```bash
cp .env.example .env
# Edit .env with your Appwrite credentials
```

### Step 6 — Enable Auth Methods
Appwrite Console → Auth → Settings → Enable Email/Password

---

## 💳 Payment Integration Options (Free Tiers)

### Option A: Stripe (Recommended)
```bash
# Install Stripe
npm install @stripe/stripe-js
```
1. Create free account at [stripe.com](https://stripe.com)
2. Use test mode — 100% free, no real charges
3. Add `VITE_STRIPE_PUBLISHABLE_KEY` to `.env`
4. Implement Stripe Checkout in `Subscription.jsx`

### Option B: M-Pesa Daraja API (Kenya)
1. Register at [developer.safaricom.co.ke](https://developer.safaricom.co.ke) — free
2. Use sandbox environment for testing
3. Integrate STK Push in `Subscription.jsx`

---

## 🎯 Features

| Feature | Description |
|---|---|
| 🔐 **Authentication** | Register, login, logout via Appwrite Auth |
| 📺 **Video Streaming** | HTML5 video player with Appwrite storage (range requests) |
| 📤 **Uploads** | Drag-and-drop video upload with progress bar |
| 💎 **Subscriptions** | Free / Basic / Premium tiers with feature gates |
| 🔍 **Search** | Search videos by title in real-time |
| 💬 **Comments** | Authenticated comments on videos |
| ❤️ **Likes** | Like/unlike videos |
| 🎨 **Animated BG** | Canvas-based floating toon elements + orbs |
| 📱 **Responsive** | Mobile-first, works on all screen sizes |
| 🌙 **Dark Theme** | Premium dark UI with brand colors |
| 🔒 **Protected Routes** | Auth-guarded pages redirect to login |

---

## 📋 Subscription Tiers

| Feature | Free | Basic (KES 299/mo) | Premium (KES 599/mo) |
|---|---|---|---|
| Videos/day | 3 | Unlimited | Unlimited |
| Quality | 480p SD | 720p HD | 4K |
| Uploads | ✗ | 5/month | Unlimited |
| Premium content | ✗ | ✓ | ✓ |
| Ads | Yes | No | No |

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite 5 |
| Routing | React Router v6 |
| Backend/Auth | Appwrite Cloud (free) |
| Database | Appwrite Database |
| Storage | Appwrite Storage |
| Video Streaming | HTML5 `<video>` + Appwrite range requests |
| Notifications | react-hot-toast |
| Animation | Canvas API (vanilla) |
| Styling | CSS Custom Properties + Inline styles |
| Fonts | Google Fonts (Dancing Script + Nunito) |

---

## 🏗 Build for Production

```bash
npm run build
# Output in /dist — deploy to Vercel, Netlify, or any static host
```

**Deploy to Vercel (free):**
```bash
npm install -g vercel
vercel --prod
```

**Deploy to Netlify (free):**
Drag `/dist` folder to [app.netlify.com/drop](https://app.netlify.com/drop)

---

## 🔧 API Reference (Appwrite Services)

All services are in `src/lib/appwrite.js`:

```js
// Auth
authService.register(email, password, name)
authService.login(email, password)
authService.logout()
authService.getCurrentUser()

// Videos
videoService.getVideos(genre, limit, offset)
videoService.getVideo(videoId)
videoService.createVideo(data)
videoService.uploadVideoFile(file, onProgress)
videoService.getVideoUrl(fileId)         // Streaming URL
videoService.getThumbnailUrl(fileId)     // Preview URL
videoService.incrementViews(videoId, currentViews)
videoService.toggleLike(videoId, currentLikes, liked)

// Profiles
profileService.getProfile(userId)
profileService.updateProfile(userId, data)
profileService.upgradeSubscription(userId, tier)

// Comments
commentService.addComment(videoId, userId, username, content)
commentService.getComments(videoId)
```

---

## 🤝 Contributing

1. Fork the repo
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit: `git commit -m 'Add your feature'`
4. Push and create a Pull Request

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

*Built with ❤️ — Bongotoons*
*Stack: React + Appwrite · Born in Bongo. Built for the World.*
