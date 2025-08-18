# Expense Tracker API

A comprehensive RESTful API for personal expense tracking built with Node.js, TypeScript, Express.js, Prisma ORM, and PostgreSQL.

## 🚀 Features

- **Complete Authentication System** - JWT with refresh tokens, password management
- **Category Management** - Organize transactions by custom categories
- **Transaction Management** - Full CRUD with advanced filtering and file uploads
- **Receipt Management** - Upload and manage receipt images/PDFs
- **Analytics Dashboard** - Financial insights and spending analysis
- **Data Validation** - Comprehensive Zod schema validation
- **File Upload** - Receipt image/PDF upload with validation
- **Mock Data Generation** - Generate realistic test data

## 🛠️ Tech Stack

- **Backend**: Node.js 18+, TypeScript, Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with refresh token rotation
- **Validation**: Zod schemas with comprehensive error handling
- **File Upload**: Multer middleware
- **API Documentation**: RESTful design with standardized responses

## 📋 Prerequisites

- Node.js 18 or higher
- PostgreSQL database
- npm or yarn package manager

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/choiruladamm/expense-tracker
   cd expense-tracker-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   cp .env.example .env
   ```
   
   Configure your `.env` file:
   ```env
   PORT=3000
   NODE_ENV=development
   DATABASE_URL="postgresql://username:password@localhost:5432/expense_tracker"
   JWT_SECRET="your-super-secret-jwt-key-change-in-production"
   JWT_EXPIRES_IN="7d"
   MAX_FILE_SIZE=5000000
   UPLOAD_PATH="./uploads"
   ```

4. **Database setup**
   ```bash
   npx prisma db push
   npx prisma generate
   ```

5. **Start the server**
   ```bash
   npm run dev
   ```

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Response Format

All API responses follow this standardized format:

**Success Response:**
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { /* response data */ },
  "meta": { /* pagination/metadata (optional) */ }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error description",
  "errors": [ /* validation errors (optional) */ ]
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (business logic errors)
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Unprocessable Entity (validation errors)
- `500` - Internal Server Error

---

## 🔐 Authentication Endpoints

### Register User
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": "clr123...",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Login
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Refresh Token
```http
POST /api/auth/refresh-token
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer {accessToken}
```

### Change Password
```http
PUT /api/auth/change-password
Authorization: Bearer {accessToken}
```

**Request Body:**
```json
{
  "currentPassword": "oldpassword123",
  "newPassword": "newpassword456",
  "confirmPassword": "newpassword456"
}
```

### Logout
```http
POST /api/auth/logout
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

---

## 📁 Category Endpoints

All category endpoints require authentication.

### Get All Categories
```http
GET /api/categories
Authorization: Bearer {accessToken}
```

### Create Category
```http
POST /api/categories
Authorization: Bearer {accessToken}
```

**Request Body:**
```json
{
  "name": "Food & Dining",
  "type": "EXPENSE",
  "color": "#FF6B6B",
  "icon": "🍔"
}
```

**Validation Rules:**
- `name`: 1-50 characters, required
- `type`: "INCOME" or "EXPENSE", required
- `color`: Valid hex color format (e.g., #FF6B6B)
- `icon`: Optional emoji or string

### Get Single Category
```http
GET /api/categories/{id}
Authorization: Bearer {accessToken}
```

### Update Category
```http
PUT /api/categories/{id}
Authorization: Bearer {accessToken}
```

### Delete Category
```http
DELETE /api/categories/{id}
Authorization: Bearer {accessToken}
```

**Note:** Categories with existing transactions cannot be deleted.

---

## 💰 Transaction Endpoints

### Get All Transactions
```http
GET /api/transactions
Authorization: Bearer {accessToken}
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)
- `type`: Filter by "INCOME" or "EXPENSE"
- `categoryId`: Filter by category ID
- `search`: Search in description and notes
- `dateFrom`: Start date (ISO format)
- `dateTo`: End date (ISO format)
- `sortBy`: Sort by "date", "amount", or "createdAt" (default: "date")
- `sortOrder`: "asc" or "desc" (default: "desc")

**Example:**
```http
GET /api/transactions?page=1&limit=10&type=EXPENSE&sortBy=amount&sortOrder=desc
```

### Create Transaction
```http
POST /api/transactions
Authorization: Bearer {accessToken}
```

**Request Body:**
```json
{
  "amount": 50000,
  "description": "Lunch at restaurant",
  "type": "EXPENSE",
  "categoryId": "clr123...",
  "date": "2025-01-15T12:00:00Z",
  "notes": "Business lunch"
}
```

**Validation Rules:**
- `amount`: Positive number, required
- `description`: 1-200 characters, required
- `type`: "INCOME" or "EXPENSE", required
- `categoryId`: Valid category ID, required
- `date`: ISO datetime string, required
- `notes`: Max 500 characters, optional

### Get Single Transaction
```http
GET /api/transactions/{id}
Authorization: Bearer {accessToken}
```

### Update Transaction
```http
PUT /api/transactions/{id}
Authorization: Bearer {accessToken}
```

### Delete Transaction
```http
DELETE /api/transactions/{id}
Authorization: Bearer {accessToken}
```

### Upload Receipt
```http
POST /api/transactions/{id}/receipt
Authorization: Bearer {accessToken}
Content-Type: multipart/form-data
```

**Form Data:**
- `receipt`: Image file (JPG, PNG) or PDF (max 5MB)

### Delete Receipt
```http
DELETE /api/transactions/{id}/receipt
Authorization: Bearer {accessToken}
```

---

## 📊 Analytics Endpoints

### Financial Summary
```http
GET /api/analytics/summary
Authorization: Bearer {accessToken}
```

**Query Parameters:**
- `month`: Specific month (1-12, optional)
- `year`: Specific year (optional)

**Response:**
```json
{
  "success": true,
  "message": "Analytics summary retrieved successfully",
  "data": {
    "totalIncome": 5000000,
    "totalExpense": 2500000,
    "netIncome": 2500000,
    "transactionCount": 45,
    "avgTransactionAmount": 166667,
    "period": {
      "from": "2025-01-01T00:00:00.000Z",
      "to": "2025-01-31T23:59:59.999Z"
    }
  }
}
```

### Monthly Breakdown
```http
GET /api/analytics/monthly/{year}
Authorization: Bearer {accessToken}
```

**Example:**
```http
GET /api/analytics/monthly/2025
```

### Category Analysis
```http
GET /api/analytics/categories
Authorization: Bearer {accessToken}
```

**Response:**
```json
{
  "success": true,
  "message": "Category analysis retrieved successfully",
  "data": {
    "expense": [
      {
        "categoryId": "clr123...",
        "categoryName": "Food & Dining",
        "categoryColor": "#FF6B6B",
        "totalAmount": 850000,
        "percentage": 45.5,
        "transactionCount": 12,
        "avgAmount": 70833,
        "type": "EXPENSE"
      }
    ],
    "income": [
      {
        "categoryId": "clr456...",
        "categoryName": "Salary",
        "categoryColor": "#10B981",
        "totalAmount": 5000000,
        "percentage": 100.0,
        "transactionCount": 1,
        "avgAmount": 5000000,
        "type": "INCOME"
      }
    ]
  }
}
```

### Basic Insights
```http
GET /api/analytics/insights
Authorization: Bearer {accessToken}
```

---

## 🔧 Utility Endpoints

### Health Check
```http
GET /health
```

### Generate Mock Data
```http
POST /api/auth/generate-mock-data?count=100
Authorization: Bearer {accessToken}
```

### Clear Mock Data
```http
DELETE /api/auth/clear-mock-data
Authorization: Bearer {accessToken}
```

### Access Uploaded Files
```http
GET /uploads/receipts/{filename}
```

---

## 🛡️ Error Handling

### Validation Errors (422)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format",
      "receivedValue": "invalid-email"
    }
  ]
}
```

### Business Logic Errors (400)
```json
{
  "success": false,
  "message": "Category already exists"
}
```

### Authentication Errors (401)
```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

---

## 🔐 Authentication Flow

1. **Register/Login** → Receive `accessToken` and `refreshToken`
2. **Use accessToken** for API requests (15-minute expiry)
3. **When token expires** → Use `refreshToken` to get new tokens
4. **Logout** → Invalidate refresh token

### Token Usage
Include the access token in the Authorization header:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📁 Project Structure

```
src/
├── modules/
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.routes.ts
│   │   ├── auth.middleware.ts
│   │   ├── auth.dto.ts
│   │   └── auth.types.ts
│   ├── categories/
│   ├── transactions/
│   └── analytics/
├── shared/
│   ├── config/
│   ├── middlewares/
│   ├── utils/
│   ├── types/
│   └── response/
├── prisma/
│   └── schema.prisma
└── app.ts
```

---

## 🚀 Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:push      # Push schema to database
npm run db:generate  # Generate Prisma client
npm run db:studio    # Open Prisma Studio
```

### Database Commands

```bash
# Reset database
npx prisma db push --force-reset

# View data
npx prisma studio

# Generate client after schema changes
npx prisma generate
```

---

## 🧪 Testing with Postman

1. **Import the collection** (if available)
2. **Set up environment variables:**
   - `baseUrl`: `http://localhost:3000`
   - `accessToken`: (auto-populated after login)
   - `refreshToken`: (auto-populated after login)

3. **Login flow:**
   - Register/Login → Tokens saved automatically
   - Use protected endpoints → Token used automatically

### Auto-Token Script
Add this to Login endpoint's **Tests** tab:
```javascript
if (pm.response.code === 200) {
    const responseJson = pm.response.json();
    if (responseJson.success && responseJson.data) {
        pm.environment.set("accessToken", responseJson.data.accessToken);
        pm.environment.set("refreshToken", responseJson.data.refreshToken);
        pm.environment.set("userId", responseJson.data.user.id);
        console.log("✅ Tokens saved to environment");
    }
}
```

---

## 📝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🤝 Support

For support, email [choiruladamm@gmail.com] or create an issue in the repository.

---

## 🎯 Roadmap

- [ ] Email notifications for transactions
- [ ] Budget tracking and alerts
- [ ] Recurring transactions
- [ ] Multi-currency support
- [ ] Data export (CSV, PDF)
- [ ] Advanced analytics and charts
- [ ] Mobile app API extensions

---

**Built with ❤️ using Node.js, TypeScript, and PostgreSQL**