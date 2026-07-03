<div align="center">

# MindSpace AI

### A modern AI-powered mental wellness platform

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://reactjs.org/)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.5-764ABC?style=for-the-badge&logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![Node.js](https://img.shields.io/badge/Node.js-22-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.21-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit-brightgreen?style=for-the-badge)]()
[![Portfolio](https://img.shields.io/badge/Portfolio-Saba_Ahmad-blue?style=for-the-badge)](https://github.com/SabaAhmad04)

**MindSpace AI** is a full-stack mental wellness application that combines journaling, mood tracking, habit building, and AI-powered insights to help users understand and improve their mental health.

---

</div>

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Screenshots](#screenshots)
- [API Overview](#api-overview)
- [Architecture](#architecture)
- [Future Improvements](#future-improvements)
- [Author](#author)
- [License](#license)

---

## Features

### Authentication & Security

- Email & password signup with OTP verification
- Google Sign-In with account linking
- Forgot password with OTP reset flow
- JWT-based session management
- Rate limiting and request throttling
- Helmet security headers
- Joi request validation

### AI-Powered Insights

- AI Chat Assistant for mental wellness conversations
- AI-powered journal entry mood analysis
- Personalized wellness suggestions based on mood history
- AI weekly report generation
- Real-time emotion prediction from text

### Journal Management

- Create, edit, and delete journal entries
- Mood and emotion tagging per entry
- AI-powered sentiment analysis on entries
- Voice note attachments
- Image uploads via Cloudinary
- Date-based journal browsing

### Mood Tracking

- Daily mood logging with 7 mood states
- Mood heatmap visualization (calendar view)
- Mood analytics with trend charts
- Score-based mood tracking (1-10)

### Habit Tracking

- Log daily habits (water, sleep, exercise, meditation, reading, study)
- Streak tracking with visual indicators
- Habit analytics and completion rates

### Goal Management

- Create, update, and delete personal goals
- Track goal progress and completion
- Goal statistics dashboard

### Analytics Dashboard

- Weekly and monthly analytics
- Emotion distribution charts
- Mood frequency analysis
- Dashboard overview with key metrics
- Interactive Recharts visualizations

### Reports

- AI-generated weekly wellness reports
- PDF report download
- Report history and management

### Universal Search

- Search across journals, moods, habits, and goals
- Search suggestions and autocomplete
- Filtered results by content type

### Notifications

- In-app notification center
- Mark as read / mark all as read
- Notification types (auth, account, system)
- Clear all notifications

### Voice Notes

- Audio file upload
- Voice note transcription
- Voice note library

### Additional

- Responsive dark-themed UI
- Loading skeletons and spinners
- Empty state components
- Toast notifications
- Framer Motion animations
- Professional HTML email templates

---

## Tech Stack

### Frontend

| Technology | Purpose |
|-----------|---------|
| React 19 | UI library |
| Redux Toolkit | State management |
| React Router 7 | Client-side routing |
| Tailwind CSS 3 | Utility-first styling |
| Axios | HTTP client |
| Vite 6 | Build tool & dev server |
| React Hook Form | Form handling & validation |
| Recharts | Data visualization charts |
| Framer Motion | Page and element animations |
| React Hot Toast | Toast notifications |
| React Icons | Icon library |
| date-fns | Date formatting utilities |

### Backend

| Technology | Purpose |
|-----------|---------|
| Node.js | JavaScript runtime |
| Express.js | Web framework |
| MongoDB + Mongoose | Database & ODM |
| JWT (jsonwebtoken) | Authentication tokens |
| bcryptjs | Password hashing |
| Google Auth Library | Google OAuth verification |
| Nodemailer | Email sending (SMTP) |
| Cloudinary | Image upload & storage |
| OpenAI SDK | AI features (via OpenRouter) |
| PDFKit | PDF report generation |
| Joi | Request validation |
| Helmet | Security headers |
| express-rate-limit | Rate limiting |
| node-cron | Scheduled tasks |
| Multer | File upload handling |

### Database

- **MongoDB Atlas** — Cloud-hosted MongoDB cluster

---

## Folder Structure

```
MindSpace/
├── client/                          # React frontend (Vite)
│   ├── public/
│   ├── src/
│   │   ├── components/              # Reusable UI components
│   │   │   ├── Layout.jsx           # App layout with sidebar
│   │   │   ├── Navbar.jsx           # Top navigation bar
│   │   │   ├── Sidebar.jsx          # Side navigation
│   │   │   ├── MoodSelector.jsx     # Mood selection component
│   │   │   ├── LoadingSpinner.jsx   # Loading indicator
│   │   │   ├── Skeleton.jsx         # Content skeleton loader
│   │   │   └── EmptyState.jsx       # Empty state placeholder
│   │   ├── pages/                   # Route pages
│   │   │   ├── Landing.jsx          # Landing / home page
│   │   │   ├── Login.jsx            # Email/password login
│   │   │   ├── Signup.jsx           # Email/password signup
│   │   │   ├── OTPVerification.jsx  # OTP verification page
│   │   │   ├── ForgotPassword.jsx   # Forgot password page
│   │   │   ├── ResetPassword.jsx    # Reset password page
│   │   │   ├── Dashboard.jsx        # Main dashboard
│   │   │   ├── JournalPage.jsx      # Journal CRUD page
│   │   │   ├── Analytics.jsx        # Analytics charts page
│   │   │   ├── AIChat.jsx           # AI chat assistant
│   │   │   ├── HabitTracker.jsx     # Habit tracking page
│   │   │   ├── Reports.jsx          # Reports page
│   │   │   ├── Search.jsx           # Universal search
│   │   │   └── Profile.jsx          # User profile page
│   │   ├── redux/                   # Redux state management
│   │   │   ├── store.js             # Redux store config
│   │   │   └── slices/              # Feature slices
│   │   │       ├── authSlice.js     # Authentication state
│   │   │       ├── journalSlice.js  # Journal state
│   │   │       ├── moodSlice.js     # Mood state
│   │   │       ├── aiSlice.js       # AI chat state
│   │   │       ├── habitSlice.js    # Habit state
│   │   │       ├── analyticsSlice.js# Analytics state
│   │   │       └── notificationSlice.js # Notifications state
│   │   ├── services/                # API service layer
│   │   │   └── api.js               # Axios instance & API calls
│   │   ├── App.jsx                  # Router & route guards
│   │   └── main.jsx                 # App entry point
│   ├── .env                         # Client environment variables
│   ├── tailwind.config.js
│   ├── vite.config.js               # Vite config with API proxy
│   └── package.json
│
├── server/                          # Express.js backend
│   ├── src/
│   │   ├── config/                  # Configuration files
│   │   │   ├── db.js                # MongoDB connection
│   │   │   ├── nodemailer.js        # SMTP transporter
│   │   │   └── cloudinary.js        # Cloudinary setup
│   │   ├── controllers/             # Route handlers
│   │   │   ├── authController.js    # Auth & account linking
│   │   │   ├── journalController.js # Journal CRUD + AI analysis
│   │   │   ├── moodController.js    # Mood CRUD + analytics
│   │   │   ├── aiController.js      # AI chat, suggestions, reports
│   │   │   ├── habitController.js   # Habit tracking + streaks
│   │   │   ├── analyticsController.js # Dashboard analytics
│   │   │   ├── reportController.js  # Reports + PDF download
│   │   │   ├── voiceController.js   # Voice notes + transcription
│   │   │   ├── searchController.js  # Universal search
│   │   │   ├── goalController.js    # Goal management
│   │   │   ├── notificationController.js # Notifications
│   │   │   └── predictionController.js   # Emotion prediction
│   │   ├── middleware/               # Express middleware
│   │   │   ├── auth.js              # JWT verification
│   │   │   ├── validate.js          # Joi validation
│   │   │   ├── errorHandler.js      # Global error handler
│   │   │   └── upload.js            # Multer file upload
│   │   ├── models/                  # Mongoose schemas
│   │   │   ├── User.js              # User with auth provider linking
│   │   │   ├── Journal.js           # Journal entries
│   │   │   ├── Mood.js              # Mood logs
│   │   │   ├── Habit.js             # Habit logs
│   │   │   ├── Goal.js              # Goals
│   │   │   ├── Report.js            # AI reports
│   │   │   ├── Chat.js              # AI chat history
│   │   │   ├── VoiceNote.js         # Voice notes
│   │   │   ├── Prediction.js        # Emotion predictions
│   │   │   └── Notification.js      # Notifications
│   │   ├── routes/                  # API route definitions
│   │   ├── services/                # Business logic services
│   │   │   ├── geminiService.js     # AI service (OpenRouter)
│   │   │   ├── mlService.js         # ML predictions
│   │   │   ├── ragService.js        # RAG (Retrieval-Augmented Gen)
│   │   │   ├── pdfService.js        # PDF generation
│   │   │   └── searchService.js     # Search logic
│   │   ├── utils/                   # Utility functions
│   │   │   ├── email.js             # Email templates & sending
│   │   │   ├── otp.js               # OTP generation & verification
│   │   │   ├── validators.js        # Joi schemas
│   │   │   ├── notification.js      # Notification helpers
│   │   │   ├── helpers.js           # General utilities
│   │   │   └── cron.js              # Scheduled tasks
│   │   └── index.js                 # Server entry point
│   ├── .env                         # Server environment variables
│   └── package.json
│
├── .env                             # Root env (optional)
├── .gitignore
├── package.json                     # Root package (concurrently)
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher
- **MongoDB Atlas** account (free tier works)
- **Google Cloud Console** project (for Google Sign-In)
- **Cloudinary** account (for image uploads)

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/SabaAhmad04/MindSpace.git
cd MindSpace
```

**2. Install root dependencies**

```bash
npm install
```

**3. Install client dependencies**

```bash
cd client
npm install
cd ..
```

**4. Install server dependencies**

```bash
cd server
npm install
cd ..
```

**5. Create environment files**

Create `client/.env`:

```env
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

Create `server/.env`:

```env
MONGODB_URI=your-mongodb-atlas-connection-string
JWT_SECRET=your-jwt-secret
JWT_EXPIRE=30d

GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-2.5-flash

CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

WHISPER_API_KEY=your-whisper-api-key

CLIENT_URL=http://localhost:5173
PORT=5000
NODE_ENV=development

OPENROUTER_API_KEY=your-openrouter-api-key
AI_PROVIDER=openrouter
AI_MODEL=deepseek/deepseek-chat-v3

GOOGLE_CLIENT_ID=your-google-client-id
```

**6. Start the backend**

```bash
cd server
npm run dev
```

**7. Start the frontend** (in a new terminal)

```bash
cd client
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## Environment Variables

### Client (`client/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID from Google Cloud Console |

### Server (`server/.env`)

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `JWT_EXPIRE` | JWT token expiry (e.g., `30d`) |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Gemini model name |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `SMTP_HOST` | SMTP server host |
| `SMTP_PORT` | SMTP server port |
| `SMTP_USER` | SMTP username (email) |
| `SMTP_PASS` | SMTP password (app password) |
| `WHISPER_API_KEY` | Whisper API key for voice transcription |
| `CLIENT_URL` | Frontend URL (for CORS and emails) |
| `PORT` | Backend server port |
| `NODE_ENV` | Environment (`development` / `production`) |
| `OPENROUTER_API_KEY` | OpenRouter API key for AI features |
| `AI_PROVIDER` | AI provider identifier |
| `AI_MODEL` | AI model name |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID (server-side verification) |

---

## Screenshots

<!-- Add your screenshots here -->

| Login | Signup | Dashboard |
|-------|--------|-----------|
| ![Login](screenshots/login.png) | ![Signup](screenshots/signup.png) | ![Dashboard](screenshots/dashboard.png) |

| AI Chat | Analytics | Journal |
|---------|-----------|---------|
| ![AI Chat](screenshots/ai-chat.png) | ![Analytics](screenshots/analytics.png) | ![Journal](screenshots/journal.png) |

| Reports | Search | Habit Tracker |
|---------|--------|---------------|
| ![Reports](screenshots/reports.png) | ![Search](screenshots/search.png) | ![Habits](screenshots/habits.png) |

---

## API Overview

### Authentication (`/api/auth`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/signup` | Register with email/password |
| POST | `/login` | Login with email/password |
| POST | `/google` | Google Sign-In / account linking |
| POST | `/verify-otp` | Verify email OTP |
| POST | `/resend-otp` | Resend verification OTP |
| POST | `/forgot-password` | Request password reset OTP |
| POST | `/resend-forgot-password-otp` | Resend password reset OTP |
| POST | `/reset-password` | Reset password with OTP |
| GET | `/me` | Get current user profile |
| PUT | `/profile` | Update user profile |
| DELETE | `/account` | Delete user account |

### Journals (`/api/journals`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all journals (with filters) |
| GET | `/:id` | Get single journal |
| POST | `/` | Create journal entry |
| PUT | `/:id` | Update journal entry |
| DELETE | `/:id` | Delete journal entry |
| POST | `/:id/analyze` | AI analysis of entry |

### Moods (`/api/moods`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/today` | Get today's mood |
| GET | `/` | Get all moods |
| POST | `/` | Log a mood |
| GET | `/heatmap` | Mood heatmap data |
| GET | `/analytics` | Mood analytics |

### AI (`/api/ai`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/analyze` | Analyze text sentiment |
| POST | `/chat` | Chat with AI assistant |
| GET | `/suggestions` | Get wellness suggestions |
| POST | `/report/weekly` | Generate weekly report |

### Habits (`/api/habits`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all habits |
| POST | `/` | Log a habit |
| GET | `/streaks` | Get habit streaks |
| GET | `/analytics` | Habit analytics |

### Goals (`/api/goals`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all goals |
| POST | `/` | Create a goal |
| PUT | `/:id` | Update a goal |
| DELETE | `/:id` | Delete a goal |
| GET | `/stats` | Goal statistics |

### Analytics (`/api/analytics`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard` | Dashboard overview |
| GET | `/weekly` | Weekly analytics |
| GET | `/monthly` | Monthly analytics |
| GET | `/emotions` | Emotion distribution |
| GET | `/frequency` | Mood frequency data |

### Reports (`/api/reports`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all reports |
| GET | `/:id` | Get single report |
| GET | `/:id/pdf` | Download report as PDF |

### Voice Notes (`/api/voice`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/upload` | Upload voice note |
| GET | `/` | Get all voice notes |
| POST | `/:id/transcribe` | Transcribe voice note |

### Search (`/api/search`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Search across all content |
| GET | `/suggestions` | Search suggestions |

### Predictions (`/api/predictions`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Predict emotion from text |
| GET | `/` | Get prediction history |

### Notifications (`/api/notifications`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all notifications |
| PUT | `/read-all` | Mark all as read |
| PUT | `/:id/read` | Mark one as read |
| DELETE | `/:id` | Delete notification |
| DELETE | `/` | Clear all notifications |

---

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│                      CLIENT (React)                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │   Pages   │  │ Components│  │  Redux   │  │   API    │ │
│  │ (14 pages)│  │ (7 comps) │  │ (slices) │  │ (Axios)  │ │
│  └─────┬────┘  └─────┬────┘  └─────┬────┘  └─────┬────┘ │
│        └──────────────┴──────────────┴──────────────┘     │
└────────────────────────┬─────────────────────────────────┘
                         │ HTTP (JSON)
┌────────────────────────┴─────────────────────────────────┐
│                      SERVER (Express)                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │  Routes   │  │Controller│  │Middleware│  │ Services │ │
│  │ (12 files)│  │(12 files)│  │  (4 files)│  │ (5 files)│ │
│  └─────┬────┘  └─────┬────┘  └─────┬────┘  └─────┬────┘ │
│        └──────────────┴──────────────┴──────────────┘     │
│                         │                                  │
│  ┌──────────┐  ┌───────┴────┐  ┌──────────────────┐      │
│  │  Models   │  │   Utils    │  │     Config       │      │
│  │(10 models)│  │ (6 files)  │  │ (db, smtp, etc.) │      │
│  └─────┬────┘  └────────────┘  └──────────────────┘      │
└─────────┼────────────────────────────────────────────────┘
          │
┌─────────┴────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │ MongoDB  │  │OpenRouter│  │Cloudinary│  │ Gmail    │ │
│  │  Atlas   │  │   AI     │  │ (images) │  │  SMTP    │ │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘ │
└──────────────────────────────────────────────────────────┘
```

---

## Future Improvements

- **Mobile App** — React Native or Flutter companion app
- **AI Voice Assistant** — Real-time voice-based wellness support
- **Push Notifications** — Browser and mobile push for reminders
- **Wearable Device Integration** — Apple Watch, Fitbit, Garmin data sync
- **Multi-language Support** — i18n for global accessibility
- **Therapist Dashboard** — Professional view for connected therapists
- **Community Features** — Anonymous peer support forums
- **Advanced ML Models** — Custom-trained mood prediction models
- **Offline Mode** — PWA with offline journaling support
- **Dark/Light Theme Toggle** — User-selectable theme preference

---

## Author

**Saba Ahmad**

- GitHub: [github.com/SabaAhmad04](https://github.com/SabaAhmad04)
- LinkedIn: [linkedin.com/in/saba-ahmad](https://linkedin.com/in/saba-ahmad)

---

## License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2025 Saba Ahmad

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
