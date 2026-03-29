# Golf Charity Subscription Platform

A subscription-based golf platform combining performance tracking, monthly prize draws, and charitable giving.

## Features

- **Subscription System** - Monthly/yearly plans via Stripe
- **Score Management** - Last 5 golf scores (Stableford format, 1-45)
- **Draw System** - Monthly draws (3/4/5 number matches)
- **Prize Pool** - Auto-calculated distribution (40%/35%/25%)
- **Charity System** - User-selected charities, min 10% contribution
- **Winner Verification** - Proof upload via Cloudinary
- **User Dashboard** - Scores, charity, winnings, subscription
- **Admin Dashboard** - Users, draws, charities, winners, reports

## Tech Stack

- **Backend:** Node.js, Express
- **Frontend:** React, Vite
- **Database:** MongoDB
- **File Storage:** Cloudinary
- **Payments:** Stripe
- **Auth:** JWT

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Stripe account
- Cloudinary account

### Installation

```bash
# Install dependencies
npm install

# Setup environment variables
cp server/.env.example server/.env
cp client/.env.example client/.env

# Edit server/.env with your credentials
# Edit client/.env with your API URL

# Seed database (optional)
cd server
npm run src/seed.js

# Run development server
npm run dev
```

### Environment Variables

**Server (.env):**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/golf-charity
JWT_SECRET=your-secret-key
NODE_ENV=development

STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

CLOUDINARY_CLOUD_NAME=xxx
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx
```

**Client (.env):**
```
VITE_API_URL=http://localhost:5000
VITE_STRIPE_PUBLIC_KEY=pk_test_xxx
```

## Test Accounts

After seeding:
- **Admin:** admin@golfcharity.com / admin123
- **User:** user1@test.com / admin123

## API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Users
- `GET /api/users/profile`
- `PUT /api/users/profile`
- `PUT /api/users/charity`

### Scores
- `GET /api/scores`
- `POST /api/scores`
- `PUT /api/scores/:id`
- `DELETE /api/scores/:id`

### Subscriptions
- `POST /api/subscriptions/create`
- `POST /api/subscriptions/webhook`
- `GET /api/subscriptions/status`
- `POST /api/subscriptions/cancel`

### Draws
- `GET /api/draws`
- `GET /api/draws/upcoming`
- `POST /api/draws/run` (admin)
- `POST /api/draws/simulate` (admin)

### Charities
- `GET /api/charities`
- `GET /api/charities/:id`
- `POST /api/charities` (admin)
- `PUT /api/charities/:id` (admin)

### Winners
- `GET /api/winners/my-winnings`
- `POST /api/winners/:id/proof`
- `PUT /api/winners/:id/verify` (admin)
- `PUT /api/winners/:id/paid` (admin)

### Admin
- `GET /api/admin/users`
- `GET /api/admin/reports`
- `GET /api/admin/analytics`

## License

MIT
