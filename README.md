# User Authentication API with JWT & Refresh Tokens

A comprehensive authentication API with JWT access tokens, refresh tokens, password management, and user profile features.

## Features

- **User Registration & Login** - Secure user authentication
- **JWT Access Tokens** - Short-lived tokens for API access (15 minutes)
- **Refresh Tokens** - Long-lived tokens for token renewal (7 days)
- **Password Management** - Change password, forgot/reset password
- **Email Verification** - Email verification system
- **Profile Management** - Update user profile information
- **Role-based Access Control** - User roles and permissions
- **Account Management** - Account deletion and logout from all devices
- **Security Features** - Password strength validation, token rotation
- **Clean Architecture** - Dependency injection, SOLID principles
- **TypeScript** - Strict typing throughout

## Tech Stack

- Node.js
- Express.js
- TypeScript
- MongoDB with Mongoose
- JWT (jsonwebtoken)
- bcryptjs for password hashing

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your configuration

5. Start development server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Base URL: `http://localhost:3002/api/v1`

### Health Check
- **GET** `/health` - Check API status

### Authentication

#### Registration & Login
- **POST** `/auth/register` - Register new user
- **POST** `/auth/login` - User login
- **POST** `/auth/refresh-token` - Refresh access token
- **POST** `/auth/logout` - Logout (invalidate refresh token)
- **POST** `/auth/logout-all` - Logout from all devices

#### Password Management
- **POST** `/auth/forgot-password` - Request password reset
- **POST** `/auth/reset-password` - Reset password with token
- **POST** `/auth/change-password` - Change password (authenticated)

#### Email Verification
- **POST** `/auth/verify-email` - Verify email with token
- **POST** `/auth/resend-verification` - Resend verification email

#### Profile Management
- **GET** `/auth/profile` - Get user profile (authenticated)
- **PUT** `/auth/profile` - Update user profile (authenticated)
- **DELETE** `/auth/account` - Delete user account (authenticated)

## Request/Response Examples

### Register User
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "64f8a1b2c3d4e5f6a7b8c9d0",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com",
      "role": "user",
      "status": "pending_verification",
      "isEmailVerified": false,
      "createdAt": "2024-01-05T10:30:00.000Z",
      "updatedAt": "2024-01-05T10:30:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "15m"
  }
}
```

### Login User
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "john.doe@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "64f8a1b2c3d4e5f6a7b8c9d0",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com",
      "role": "user",
      "status": "active",
      "isEmailVerified": true,
      "lastLoginAt": "2024-01-05T15:30:00.000Z",
      ...
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "15m"
  }
}
```

### Refresh Token
```http
POST /api/v1/auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "15m"
  }
}
```

### Get Profile (Authenticated)
```http
GET /api/v1/auth/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "64f8a1b2c3d4e5f6a7b8c9d0",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "role": "user",
    "status": "active",
    "phoneNumber": "+1234567890",
    "bio": "Software developer",
    "isEmailVerified": true,
    "lastLoginAt": "2024-01-05T15:30:00.000Z",
    "createdAt": "2024-01-05T10:30:00.000Z",
    "updatedAt": "2024-01-05T16:00:00.000Z"
  }
}
```

### Update Profile (Authenticated)
```http
PUT /api/v1/auth/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Smith",
  "phoneNumber": "+1234567890",
  "bio": "Senior Software Developer"
}
```

### Change Password (Authenticated)
```http
POST /api/v1/auth/change-password
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "currentPassword": "SecurePass123!",
  "newPassword": "NewSecurePass456!",
  "confirmNewPassword": "NewSecurePass456!"
}
```

### Forgot Password
```http
POST /api/v1/auth/forgot-password
Content-Type: application/json

{
  "email": "john.doe@example.com"
}
```

### Reset Password
```http
POST /api/v1/auth/reset-password
Content-Type: application/json

{
  "token": "reset-token-from-email",
  "password": "NewSecurePass456!",
  "confirmPassword": "NewSecurePass456!"
}
```

### Logout
```http
POST /api/v1/auth/logout
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Logout All Devices (Authenticated)
```http
POST /api/v1/auth/logout-all
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Data Models

### User Roles
- `user` - Regular user
- `admin` - Administrator
- `moderator` - Moderator

### User Status
- `active` - Active user
- `inactive` - Inactive user
- `suspended` - Suspended user
- `pending_verification` - Email verification pending

### User Fields
- `firstName` (required) - User's first name
- `lastName` (required) - User's last name
- `email` (required, unique) - User's email address
- `password` (required) - Hashed password
- `role` - User role (default: user)
- `status` - Account status (default: pending_verification)
- `phoneNumber` (optional) - Phone number
- `dateOfBirth` (optional) - Date of birth
- `bio` (optional) - User biography
- `isEmailVerified` - Email verification status
- `lastLoginAt` - Last login timestamp
- `createdAt` - Account creation timestamp
- `updatedAt` - Last update timestamp

## Security Features

### Password Requirements
- Minimum 8 characters
- At least one lowercase letter
- At least one uppercase letter
- At least one number
- At least one special character (@$!%*?&)

### Token Management
- **Access Tokens**: Short-lived (15 minutes) for API access
- **Refresh Tokens**: Long-lived (7 days) for token renewal
- **Token Rotation**: New refresh token issued on each refresh
- **Automatic Cleanup**: Expired tokens are automatically removed

### Authentication Flow
1. User registers/logs in → Receives access + refresh tokens
2. Use access token for API requests
3. When access token expires → Use refresh token to get new tokens
4. Refresh token is invalidated and new one is issued
5. On logout → Refresh token is invalidated

## Environment Variables

```env
NODE_ENV=development
PORT=3002
MONGODB_URI=mongodb://localhost:27017/user-auth-api
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your-super-secret-refresh-token-key
REFRESH_TOKEN_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=12
PASSWORD_RESET_EXPIRES_IN=10m
EMAIL_VERIFICATION_EXPIRES_IN=24h
```

## Architecture

The project follows Clean Architecture principles:

```
src/
├── config/          # Database and app configuration
├── controllers/     # HTTP request handlers
├── interfaces/      # TypeScript interfaces and contracts
│   ├── dtos/       # Data Transfer Objects
│   ├── repositories/# Repository interfaces
│   └── services/   # Service interfaces
├── middlewares/     # Express middlewares (auth, validation, error)
├── models/         # Mongoose models
├── repositories/   # Data access layer
├── routes/         # Express routes
├── services/       # Business logic layer
└── utils/          # Utility functions (tokens, passwords)
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues

## Features Highlights

### JWT Token Management
- Secure token generation and validation
- Automatic token rotation on refresh
- Token blacklisting on logout

### Password Security
- Strong password requirements
- bcrypt hashing with configurable salt rounds
- Secure password reset flow

### Email Verification
- Email verification tokens
- Resend verification functionality
- Account status management

### Profile Management
- Comprehensive user profiles
- Secure profile updates
- Account deletion with password confirmation

### Role-based Access Control
- Multiple user roles
- Permission-based route protection
- Flexible authorization middleware