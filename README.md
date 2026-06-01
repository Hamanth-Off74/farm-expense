# AgriTrack - Modern MERN Stack Farm Management

A premium farm management and financial tracking system built with the MERN stack (MongoDB, Express, React, Node.js).

## 🚀 Features
- **Modern Dashboard**: Visual overview of farm finances using Recharts.
- **Financial Tracking**: Comprehensive expense and income management.
- **Crop Lifecycle**: Manage planting cycles and field locations.
- **Reports**: Generate weekly, monthly, and yearly financial summaries.
- **Profile Management**: Secure user settings and farm information.
- **Premium UI**: Built with React, Tailwind CSS, and Framer Motion for a smooth experience.

## 🛠️ Tech Stack
- **Frontend**: React, Vite, Tailwind CSS, Lucide Icons, Recharts, Framer Motion.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (Mongoose).
- **Auth**: JSON Web Tokens (JWT) & BcryptJS.

## 🏁 Getting Started

### Prerequisites
- Node.js installed.
- MongoDB running at `mongodb://localhost:27017`.

### Installation
1. Install all dependencies from the root:
   ```bash
   npm run install-all
   ```

2. Start the application:
   ```bash
   npm start
   ```

## 📂 Project Structure
- `/frontend`: React application (Vite-powered).
- `/backend`: Node/Express API.
- `/package.json`: Universal scripts for both environments.

## 📡 API Endpoints
- `POST /api/auth/register` - Create account.
- `POST /api/auth/login` - User login.
- `GET /api/dashboard/summary` - Performance stats.
- `GET /api/expenses` - Expense list.
- `GET /api/crops` - Crop management.
- `GET /api/reports` - Analytics data.
