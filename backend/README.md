# Farmer Agri-Expense Tracker - Backend API

A Node.js/Express backend with MongoDB for the Farmer Agri-Expense Tracker Flutter application.

## 🚀 Quick Start

### Prerequisites

1. **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
2. **MongoDB** - [Download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/atlas)

### Installation

1. **Navigate to the backend folder:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   
   Edit the `.env` file:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/farmer_agri_expense
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   JWT_EXPIRE=30d
   ```

   > ⚠️ **Important:** Change `JWT_SECRET` to a strong, unique value in production!

4. **Start MongoDB:**
   - **Local MongoDB:** Make sure MongoDB is running on your system
   - **MongoDB Atlas:** Update `MONGODB_URI` with your Atlas connection string

5. **Run the server:**
   ```bash
   # Development mode (with auto-restart)
   npm run dev
   
   # Production mode
   npm start
   ```

6. **Verify the server is running:**
   
   Open http://localhost:5000/api/health in your browser. You should see:
   ```json
   {"status": "OK", "message": "Server is running"}
   ```

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user profile |
| PUT | `/api/auth/update` | Update user profile |

### Expenses

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/expenses` | Get all expenses |
| GET | `/api/expenses/:id` | Get single expense |
| POST | `/api/expenses` | Create new expense |
| PUT | `/api/expenses/:id` | Update expense |
| DELETE | `/api/expenses/:id` | Delete expense |

### Incomes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/incomes` | Get all incomes |
| GET | `/api/incomes/:id` | Get single income |
| POST | `/api/incomes` | Create new income |
| PUT | `/api/incomes/:id` | Update income |
| DELETE | `/api/incomes/:id` | Delete income |

### Crops

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/crops` | Get all crops with financial summary |
| GET | `/api/crops/:name` | Get detailed crop info |

### Reports

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports?period=monthly` | Get financial reports (monthly/yearly) |

### Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/summary` | Get dashboard summary |

## 📝 Request/Response Examples

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Farmer",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Add Expense (requires authentication)
```bash
curl -X POST http://localhost:5000/api/expenses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "type": "Seeds",
    "amount": 5000,
    "crop": "Wheat",
    "date": "2025-12-25",
    "notes": "High quality wheat seeds"
  }'
```

### Add Income (requires authentication)
```bash
curl -X POST http://localhost:5000/api/incomes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "crop": "Wheat",
    "buyer": "Grain Market",
    "quantity": 500,
    "amount": 25000,
    "date": "2025-12-25"
  }'
```

## 🔧 Flutter Configuration

Update the API base URL in your Flutter app:

**File:** `lib/services/api_service.dart` and `lib/services/auth_service.dart`

```dart
// For local development (Chrome/Web)
static const String baseUrl = 'http://localhost:5000/api';

// For Android Emulator
static const String baseUrl = 'http://10.0.2.2:5000/api';

// For iOS Simulator
static const String baseUrl = 'http://localhost:5000/api';

// For physical device (use your computer's IP)
static const String baseUrl = 'http://192.168.1.XXX:5000/api';
```

## 📁 Project Structure

```
backend/
├── middleware/
│   └── auth.js          # JWT authentication middleware
├── models/
│   ├── User.js          # User model
│   ├── Expense.js       # Expense model
│   ├── Income.js        # Income model
│   └── Crop.js          # Crop model
├── routes/
│   ├── auth.js          # Authentication routes
│   ├── expenses.js      # Expense routes
│   ├── incomes.js       # Income routes
│   ├── crops.js         # Crop routes
│   ├── reports.js       # Report routes
│   └── dashboard.js     # Dashboard routes
├── .env                 # Environment variables
├── package.json         # Dependencies
├── server.js            # Main server file
└── README.md            # This file
```

## 🔐 Security Notes

1. **JWT Secret:** Always use a strong, unique JWT_SECRET in production
2. **CORS:** The backend allows all origins by default. Configure CORS for production
3. **HTTPS:** Use HTTPS in production
4. **MongoDB:** Secure your MongoDB instance with authentication

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod --version`
- Check if MongoDB service is started
- Verify the connection string in `.env`

### CORS Issues
- The backend allows all origins by default
- For production, configure specific origins in `server.js`

### Port Already in Use
- Change the PORT in `.env` file
- Or kill the process using the port

## 📄 License

MIT License - Feel free to use this for your projects!
