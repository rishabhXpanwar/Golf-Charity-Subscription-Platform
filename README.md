# ⛳ Golf Charity Subscription Platform

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Payments-Stripe-635BFF?logo=stripe&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue)

A full-stack, subscription-based golf platform that combines **performance tracking**, **monthly prize draws**, and **charitable giving**. Players subscribe, submit their Stableford scores, automatically enter monthly number draws, and direct a portion of their winnings to the charity of their choice.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Seeding the Database](#seeding-the-database)
  - [Running the App](#running-the-app)
- [Test Accounts](#test-accounts)
- [Frontend Pages](#frontend-pages)
- [API Reference](#api-reference)
- [How the Draw Works](#how-the-draw-works)
- [Contributing](#contributing)
- [License](#license)

---

## Features

| Feature | Description |
|---|---|
| 🔐 **Authentication** | JWT-based registration & login with secure HTTP-only cookies |
| 💳 **Subscriptions** | Monthly & yearly plans processed via Stripe (webhook-driven) |
| 🏌️ **Score Management** | Store last 5 Stableford scores (range 1–45) per active subscriber |
| 🎱 **Monthly Draw** | Scores become draw entries; winners matched on 3, 4, or 5 numbers |
| 💰 **Prize Pool** | Auto-calculated split — 40% (5-match), 35% (4-match), 25% (3-match) |
| 🎗️ **Charity System** | Each user selects a charity and donates a minimum 10% of winnings |
| 📸 **Winner Verification** | Winners upload proof via Cloudinary; admin verifies & marks paid |
| 📊 **User Dashboard** | View scores, active draw, charity selection, subscription status & winnings |
| 🛡️ **Admin Dashboard** | Manage users, run/simulate draws, manage charities, verify winners & generate reports |
| 🔒 **Rate Limiting** | 100 requests / 15 min per IP to protect all API endpoints |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Runtime** | Node.js 18+ |
| **Backend** | Express 4, express-validator, express-rate-limit |
| **Frontend** | React 18, Vite 5, React Router 6, Framer Motion |
| **Database** | MongoDB 8 via Mongoose 8 |
| **File Storage** | Cloudinary (winner proof uploads via Multer) |
| **Payments** | Stripe (subscriptions + webhooks) |
| **Authentication** | JSON Web Tokens (JWT) + bcryptjs |
| **HTTP Client** | Axios |

---

## Project Structure

```
golf-charity-platform/
├── package.json              # Root workspace (npm workspaces)
├── client/                   # React / Vite frontend
│   ├── src/
│   │   ├── App.jsx           # Routes
│   │   ├── context/          # AuthContext (global auth state)
│   │   ├── components/       # Layout, Navbar, Footer, route guards
│   │   ├── pages/            # User-facing pages
│   │   │   └── admin/        # Admin-only pages
│   │   └── services/         # Axios API service helpers
│   └── vite.config.js
└── server/                   # Express / Node.js backend
    └── src/
        ├── index.js          # App entry point, DB connection
        ├── models/           # Mongoose models (User, Score, Draw, Charity, Subscription, Winner)
        ├── routes/           # Express routers
        ├── controllers/      # Route handler logic
        ├── middleware/        # Auth, admin guards, validation
        ├── utils/            # Prize calculation, draw helpers
        └── seed.js           # Database seeder
```

---

## Getting Started

### Prerequisites

- **Node.js** 18 or higher
- **MongoDB** — local instance or [MongoDB Atlas](https://www.mongodb.com/atlas)
- **Stripe** account — [https://stripe.com](https://stripe.com) (test keys are fine for local dev)
- **Cloudinary** account — [https://cloudinary.com](https://cloudinary.com)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/rishabhXpanwar/Golf-Charity-Subscription-Platform.git
cd Golf-Charity-Subscription-Platform

# 2. Install all dependencies (root, client & server workspaces)
npm install
```

### Environment Variables

Copy the example files and fill in your credentials:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**`server/.env`**

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/golf-charity
JWT_SECRET=your-super-secret-jwt-key
NODE_ENV=development

# Stripe
STRIPE_SECRET_KEY=<your_stripe_secret_key>
STRIPE_WEBHOOK_SECRET=<your_stripe_webhook_secret>

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# (Production only) Frontend origin for CORS
CLIENT_URL=https://your-frontend-domain.com
```

**`client/.env`**

```env
VITE_API_URL=http://localhost:5000
VITE_STRIPE_PUBLIC_KEY=<your_stripe_publishable_key>
```

### Seeding the Database

Populate MongoDB with sample users, charities, draws, and scores:

```bash
cd server
node src/seed.js
```

### Running the App

```bash
# From the project root — starts both server (port 5000) and client (port 5173) concurrently
npm run dev
```

| Command | Description |
|---|---|
| `npm run dev` | Start client + server in parallel (development) |
| `npm run server` | Start backend only |
| `npm run client` | Start frontend only |
| `npm run build` | Build client for production |
| `npm run start` | Run production server |

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Test Accounts

After running the seeder the following accounts are available:

| Role | Email | Password |
|---|---|---|
| **Admin** | admin@golfcharity.com | admin123 |
| **User** | user1@test.com | admin123 |

---

## Frontend Pages

| Route | Access | Description |
|---|---|---|
| `/` | Public | Landing / Home page |
| `/login` | Public | Login form |
| `/register` | Public | Registration form |
| `/charities` | Public | Browse all registered charities |
| `/charities/:id` | Public | Individual charity detail page |
| `/draws` | Public | View upcoming & past draw results |
| `/dashboard` | 🔒 Auth | Personal dashboard — scores, draw, charity & subscription summary |
| `/scores` | 🔒 Auth | Manage your last 5 Stableford scores |
| `/subscription` | 🔒 Auth | Subscribe, upgrade or cancel via Stripe |
| `/winners` | 🔒 Auth | View your winning history & upload proof |
| `/admin` | 🛡️ Admin | Admin overview dashboard |
| `/admin/users` | 🛡️ Admin | Manage all platform users |
| `/admin/draws` | 🛡️ Admin | Run, simulate & publish monthly draws |
| `/admin/charities` | 🛡️ Admin | Create & edit charities |
| `/admin/winners` | 🛡️ Admin | Verify proofs & mark prizes as paid |
| `/admin/reports` | 🛡️ Admin | Financial and analytics reports |

---

## API Reference

All endpoints are prefixed with `/api`. Protected routes require a valid `Authorization: Bearer <token>` header (or the auth cookie set on login).

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Server health check |

### Authentication — `/api/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Register a new user |
| POST | `/api/auth/login` | — | Login and receive JWT |
| GET | `/api/auth/me` | 🔒 | Get the currently authenticated user |

### Users — `/api/users`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/users/profile` | 🔒 | Get user profile |
| PUT | `/api/users/profile` | 🔒 | Update profile details |
| PUT | `/api/users/charity` | 🔒 | Set preferred charity & donation percentage |

### Scores — `/api/scores`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/scores` | 🔒 | Get user's current scores |
| POST | `/api/scores` | 🔒 | Add a new score |
| PUT | `/api/scores/:id` | 🔒 | Update an existing score |
| DELETE | `/api/scores/:id` | 🔒 | Remove a score |

### Subscriptions — `/api/subscriptions`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/subscriptions/create` | 🔒 | Create a Stripe subscription |
| POST | `/api/subscriptions/webhook` | — | Stripe webhook handler |
| GET | `/api/subscriptions/status` | 🔒 | Get current subscription status |
| POST | `/api/subscriptions/cancel` | 🔒 | Cancel the active subscription |

### Draws — `/api/draws`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/draws` | — | List all draws (paginated) |
| GET | `/api/draws/upcoming` | — | Get the next scheduled draw |
| POST | `/api/draws/run` | 🛡️ Admin | Execute the monthly draw |
| POST | `/api/draws/simulate` | 🛡️ Admin | Simulate a draw without publishing |

### Charities — `/api/charities`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/charities` | — | List all charities |
| GET | `/api/charities/:id` | — | Get charity details |
| POST | `/api/charities` | 🛡️ Admin | Create a new charity |
| PUT | `/api/charities/:id` | 🛡️ Admin | Update a charity |

### Winners — `/api/winners`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/winners/my-winnings` | 🔒 | List authenticated user's winnings |
| POST | `/api/winners/:id/proof` | 🔒 | Upload winning proof (Cloudinary) |
| PUT | `/api/winners/:id/verify` | 🛡️ Admin | Verify a winner's proof |
| PUT | `/api/winners/:id/paid` | 🛡️ Admin | Mark prize as paid |

### Admin — `/api/admin`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/admin/users` | 🛡️ Admin | List all users with subscription details |
| GET | `/api/admin/reports` | 🛡️ Admin | Financial reports & summaries |
| GET | `/api/admin/analytics` | 🛡️ Admin | Platform analytics & statistics |

---

## How the Draw Works

1. **Entry** — Every active subscriber with 5 recorded Stableford scores (1–45) is automatically entered into the upcoming monthly draw.
2. **Draw execution** — Admin triggers `/api/draws/run`. The system generates 5 winning numbers and compares them against each participant's scores.
3. **Prize tiers** — Matches are counted per participant:
   - **5 matches** → 40% of the prize pool
   - **4 matches** → 35% of the prize pool
   - **3 matches** → 25% of the prize pool
   - No match → jackpot rolls over to the next month
4. **Charity contribution** — Each winner's chosen charity receives at least **10%** of their prize (configurable up to 100%).
5. **Verification** — Winners upload photo/document proof. Admin verifies and marks the prize as paid.

---

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m 'feat: add your feature'`
4. Push the branch: `git push origin feature/your-feature-name`
5. Open a Pull Request

---

## License

This project is licensed under the [MIT License](LICENSE).
