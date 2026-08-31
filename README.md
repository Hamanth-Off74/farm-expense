# 🌾 Farm Expense - Smart Agricultural Finance Manager

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-brightgreen)](https://farm-expense-mauve.vercel.app/)
[![Backend](https://img.shields.io/badge/Backend-Render-blue)](https://farm-expense.onrender.com)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A premium **full-stack farm management and financial tracking system** built with the MERN stack. Designed specifically for farmers to track daily expenses, manage incomes, monitor crop cycles, receive Mandi (market) prices, and get SMS task reminders via Twilio.

---

## 🚀 Live Demo

- **Frontend (Vercel):** https://farm-expense-mauve.vercel.app/
- **Backend API (Render):** https://farm-expense.onrender.com/api/health

---

## ✨ Features

| Feature | Description |
|---|---|
| 📊 **Smart Dashboard** | Visual overview of farm finances with Recharts bar and pie charts |
| 💰 **Expense Tracking** | Log seeds, fertilizer, labor, machinery costs with bill image upload |
| 📈 **Income Management** | Track crop sales, quantity, and rate calculations |
| 🌱 **Crop Lifecycle** | Manage planting cycles, field locations, and crop status |
| 📋 **Task Reminders** | Set due dates for farm tasks with browser push notifications |
| 📱 **Twilio SMS Alerts** | Automatic SMS reminders sent to your phone when tasks are due |
| 📉 **Mandi Prices** | Real-time agricultural market prices (मंडी भाव / மண்டி விலைகள்) |
| 📄 **Reports** | Generate weekly, monthly, yearly financial summaries |
| 🌐 **Multi-Language** | Full support for English, Hindi (हिंदी), and Tamil (தமிழ்) |
| 🔐 **Clerk Auth** | Secure authentication with Clerk (Google, email sign-in) |
| 🤖 **AI Bill Scanner** | Scan expense bills using Google Gemini AI |
| 🔔 **Push Notifications** | Web push notifications for task reminders |
| 🎙️ **Voice Assistant** | Voice guidance for navigating the app |

---

## 🛠️ Tech Stack

### Frontend
- **React 18** + **Vite**
- **Tailwind CSS** + **Framer Motion**
- **Lucide Icons** + **Recharts**
- **Clerk** (Authentication)
- **i18n** (Multi-language: English, Hindi, Tamil)
- **Axios** (API calls)

### Backend
- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose**
- **Clerk SDK** (JWT verification)
- **Twilio** (SMS notifications)
- **Web Push** (VAPID browser notifications)
- **Google Gemini AI** (Bill scanning)
- **Multer** (File uploads)
- **Node-cron** (Task scheduler)

---

## 📂 Project Structure

```
farm-expense/
├── frontend/                   # React + Vite application
│   ├── public/
│   │   └── sw.js               # Service worker for push notifications
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Expenses.jsx
│   │   │   ├── Incomes.jsx
│   │   │   ├── Crops.jsx
│   │   │   ├── Tasks.jsx
│   │   │   ├── DailyPrices.jsx
│   │   │   ├── Reports.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── AboutProject.jsx
│   │   │   └── LandingPage.jsx
│   │   ├── components/
│   │   │   ├── VoiceAssistant.jsx
│   │   │   └── BillScanner.jsx
│   │   ├── i18n/
│   │   │   └── translations.js  # English, Hindi, Tamil translations
│   │   ├── Layout.jsx
│   │   ├── App.jsx
│   │   └── api.js
│   ├── vercel.json             # SPA routing config for Vercel
│   └── vite.config.js
│
├── backend/                    # Node.js + Express API
│   ├── models/
│   │   ├── User.js
│   │   ├── Expense.js
│   │   ├── Income.js
│   │   ├── Crop.js
│   │   ├── Task.js
│   │   └── DailyPrice.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── expenses.js
│   │   ├── incomes.js
│   │   ├── crops.js
│   │   ├── tasks.js
│   │   ├── reports.js
│   │   ├── dashboard.js
│   │   └── dailyPrices.js
│   ├── middleware/
│   │   └── auth.js             # Clerk auth sync to MongoDB
│   ├── services/
│   │   ├── pushScheduler.js    # Task notification scheduler
│   │   └── twilioService.js    # SMS via Twilio
│   └── server.js
│
└── README.md
```

---

## 🏁 Getting Started (Local Development)

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- Clerk account (for authentication)

### 1. Clone the repository
```bash
git clone https://github.com/Hamanth-Off74/farm-expense.git
cd farm-expense
```

### 2. Set up the Backend
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` folder:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxx.mongodb.net/farmer_agri_expense
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=30d
GEMINI_API_KEY=your_gemini_api_key
DATA_GOV_IN_API_KEY=your_data_gov_api_key
VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
CLERK_SECRET_KEY=your_clerk_secret_key
CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
NEWSDATA_API_KEY=your_newsdata_api_key
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1xxxxxxxxxx
```

```bash
npm start
```

### 3. Set up the Frontend
```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend/` folder:
```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxx
VITE_API_URL=http://localhost:5000/api
VITE_BACKEND_URL=http://localhost:5000
```

```bash
npm run dev
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Server health check |
| `GET` | `/api/auth/me` | Get current user profile |
| `PUT` | `/api/auth/update` | Update user profile |
| `GET` | `/api/dashboard/summary` | Financial overview stats |
| `GET/POST` | `/api/expenses` | Expense management |
| `GET/POST` | `/api/incomes` | Income management |
| `GET/POST` | `/api/crops` | Crop management |
| `GET/POST` | `/api/tasks` | Task management |
| `GET` | `/api/daily-prices` | Mandi market prices |
| `GET` | `/api/reports` | Financial reports |

---

## 🌐 Deployment

### Frontend → Vercel
| Setting | Value |
|---------|-------|
| Root Directory | `frontend` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

**Environment Variables (Vercel):**
```
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_API_URL=https://farm-expense.onrender.com/api
VITE_BACKEND_URL=https://farm-expense.onrender.com
```

### Backend → Render
| Setting | Value |
|---------|-------|
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |

Add all `.env` variables from above in Render's Environment tab.

---

## 📱 SMS Task Reminders (Twilio)

When a task is due, the system automatically:
1. Checks every 15 seconds for overdue tasks via `pushScheduler.js`
2. Sends a browser push notification (if user granted permission)
3. Sends an SMS to the user's registered phone number via Twilio

To enable SMS, users must save their phone number (in E.164 format, e.g., `+919876543210`) in their Profile settings.

---

## 📸 Screenshots

| Landing Page | Dashboard | Mandi Prices |
|---|---|---|
| Clean welcome page with Sign In/Register options | Financial overview with charts | Real-time market crop prices |

---

## 👨‍💻 Author

**Hamanth A** - MCA Project
- GitHub: [@Hamanth-Off74](https://github.com/Hamanth-Off74)

---

## 📜 License

This project is licensed under the MIT License.
