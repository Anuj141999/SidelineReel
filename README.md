# SidelineReel – Smart Highlight Review

**Live Demo:** https://sideline-reel-seven.vercel.app/

SidelineReel is a youth sports highlight verification platform built for **Dehradun United U14**, enabling coaches to review simulated AI-generated match highlights, correct player assignments, remove false positives, and approve personalized player reels before publishing them to families.

## Key Pages & Workflows

- **Coach Dashboard (`/`)**: Team overview, KPI metrics (Total Generated Clips, Pending Reviews, Approved Reels), recent match cards, and squad reel readiness.
- **Match Highlights (`/matches` & `/matches/[matchId]`)**: Video library view of AI-generated highlights with player filters, status badges, and interactive clip previews.
- **Highlight Review (`/review`)**: Coaching studio with dark video playback, timeline clip markers, player reassignment dropdown, clip review/removal controls, and reel approval with confirmation.
- **Parent View (`/parent`)**: Family-facing portal strictly displaying **approved** personalized highlight reels, match dates, weekly coach recaps, and simulated video playback.

> **Note:** All AI highlight detections, confidence scores, and video playback are simulated demonstration data for this MVP.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Icons:** Lucide React

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
