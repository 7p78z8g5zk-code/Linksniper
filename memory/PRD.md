# ShortNWait - Secure Link Shortener PRD

## Original Problem Statement
Build a secure link shortener system using Python (backend/API) + React (frontend) where:
- User clicks a short link → 15-second countdown page opens
- Seconds 1-5: Show Adsterra banner + native ads
- Seconds 6-15: Trigger Adsterra popunder ads
- After countdown: Automatic redirect to original URL
- Features: Adsterra monetization, anti-fraud checks, mobile-friendly UI, fast loading, database for links + clicks

## User Personas
1. **Link Monetizers**: Website owners/content creators wanting to earn from shared links
2. **Marketers**: Track click performance and audience behavior
3. **Admin Users**: Manage and monitor all shortened links

## Core Requirements (Static)
- JWT-based admin authentication
- Link CRUD operations (create, read, update, delete)
- 15-second countdown with ad placements
- Click tracking with analytics
- Anti-fraud: Bot detection, IP rate limiting
- Mobile-first responsive design
- Adsterra ad integration (banner, native, popunder)

## Architecture
- **Backend**: FastAPI (Python) on port 8001
- **Frontend**: React with Tailwind CSS on port 3000
- **Database**: MongoDB
- **Auth**: JWT tokens with bcrypt password hashing

## What's Been Implemented (Feb 3, 2026)

### Backend (server.py)
- ✅ User registration/login with JWT
- ✅ Link management (create, list, delete, toggle active)
- ✅ Short code generation (6-char alphanumeric)
- ✅ Click recording with metadata
- ✅ Analytics endpoint with stats
- ✅ Anti-fraud: Bot detection via user-agent patterns
- ✅ Rate limiting: 30 requests/minute per IP

### Frontend
- ✅ Landing page with hero section
- ✅ Login/Register pages with form validation
- ✅ Dashboard with link management
- ✅ Analytics page with stats cards
- ✅ Countdown page (15 seconds) with:
  - Banner ad placement (top)
  - Native ad placement (bottom)
  - Popunder trigger at second 10
  - Progress bar animation
  - Skip button at 5 seconds

### Adsterra Integration
- ✅ Banner ad: 728x90 format
- ✅ Native ads: Container-based
- ✅ Popunder: Triggered during countdown

## API Endpoints
| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| /api/auth/register | POST | No | Create new user |
| /api/auth/login | POST | No | Login user |
| /api/auth/me | GET | Yes | Get current user |
| /api/links | GET | Yes | List user's links |
| /api/links | POST | Yes | Create short link |
| /api/links/:id | DELETE | Yes | Delete link |
| /api/links/:id/toggle | PATCH | Yes | Toggle link active |
| /api/r/:code | GET | No | Get redirect info |
| /api/r/:code/click | POST | No | Record click |
| /api/stats | GET | Yes | Get analytics |

## Prioritized Backlog

### P0 (Critical) - DONE
- [x] User authentication
- [x] Link creation/management
- [x] Countdown page with redirect
- [x] Basic analytics

### P1 (High Priority)
- [ ] Geographic click tracking (IP geolocation)
- [ ] Custom redirect delay configuration
- [ ] Link expiration dates
- [ ] Click fraud scoring system

### P2 (Nice to Have)
- [ ] QR code generation for links
- [ ] Bulk link import/export
- [ ] Webhook notifications
- [ ] Revenue tracking integration
- [ ] A/B testing for ad placements

## Next Tasks
1. Add geo-location for clicks (IP-to-country lookup)
2. Implement link expiration feature
3. Add more detailed click analytics (hourly breakdown)
4. Password reset functionality
5. Two-factor authentication for admin
