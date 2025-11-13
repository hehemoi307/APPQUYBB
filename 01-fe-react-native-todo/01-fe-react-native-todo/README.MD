# React Native Travel App (local workspace)

This repository is an Expo-based React Native sample app (Travel App). I added an Auth flow and supporting tooling.

Quick start (Windows / PowerShell)

1. Install dependencies

```powershell
cd .\01-fe-react-native-todo
npm install
```

2. Run on Android emulator or device

Start Metro / Expo and open on Android:

```powershell
npm run android
```

If your emulator is not started, open Android Studio > AVD Manager and start an AVD, or connect a device with USB debugging.

3. Run tests

```powershell
npm test
```

4. Lint and format

```powershell
npm run lint
npm run format
```

Notes
- Auth uses a mock `AuthService` with demo accounts (superadmin/admin/manager/user1). After login, the app navigates to the main tab navigator.
- I added ESLint, Prettier, Jest, a basic GitHub Actions workflow, and a unit test for the Auth screen (see `src/screens/__tests__`).

If you want me to proceed with upgrading dependencies to address vulnerabilities or integrate Google/Facebook OAuth, tell me and I will continue.
# 🌟 Travel App - Complete Travel Management Solution

A comprehensive travel management application built with **React Native** frontend and **Node.js + SQL Server** backend. Features group travel planning, shared expense tracking, photo gallery, and collaborative itinerary management.

## 📱 Features Overview

### 🔐 **Advanced Authentication & Authorization**
- **5-Tier Role System**: Super Admin, Admin, Manager, User, Guest
- **JWT Authentication** with refresh tokens
- **Permission-based UI** controls
- **Secure password** hashing and validation

### 👥 **Group Travel Management**
- **Create and join travel groups** with invitation system
- **Role-based group permissions** (Owner, Admin, Member)
- **Group settings** and member management
- **Real-time group updates** and notifications

### 💰 **Shared Wallet & Expense Tracking**
- **Group shared wallets** with transaction history
- **Bill splitting** functionality with multiple participants
- **Expense categories** and receipt photo uploads
- **Approval workflow** for expenses
- **Currency support** and balance tracking

### 📸 **Collaborative Photo Gallery**
- **Group photo sharing** with unlimited uploads
- **Like and comment** system for photos
- **Photo organization** by trips and events
- **High-quality image** upload with automatic compression
- **Photo metadata** and location tagging

### 🗓️ **Group Itinerary Planning**
- **Collaborative trip planning** with multiple contributors
- **Activity scheduling** with time and location details
- **Cost estimation** and budget tracking
- **Status tracking** (Planned, In Progress, Completed)
- **Assignment system** for activities

### 🛡️ **Security & Performance**
- **Rate limiting** and API protection
- **Image optimization** and caching
- **Offline data synchronization**
- **Error handling** and retry mechanisms
- **Data validation** and sanitization

## 🏗️ Architecture

### Frontend (React Native)
```
src/
├── components/          # Reusable UI components
├── screens/            # App screens and navigation
├── services/           # API services and business logic
├── contexts/           # React Context providers
├── types/              # TypeScript type definitions
├── utils/              # Helper functions and utilities
└── assets/             # Images, fonts, and static assets
```

### Backend (Node.js + SQL Server)
```
backend/
├── src/
│   ├── controllers/    # Route controllers
│   ├── services/       # Business logic services
│   ├── models/         # Database models
│   ├── middleware/     # Auth, validation, error handling
│   ├── routes/         # API route definitions
│   ├── config/         # Database and app configuration
│   └── utils/          # Helper functions
├── database/           # SQL schema and migrations
└── uploads/            # File upload storage
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v20.14.0 or higher)
- **React Native CLI** or **Expo CLI**
- **SQL Server** (Local or Cloud instance)
- **Android Studio** or **Xcode** for mobile development

### 📱 Frontend Setup (React Native)

```bash
# Install dependencies
npm install

# For iOS (macOS only)
cd ios && pod install && cd ..

# Start Metro bundler
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

### 🖥️ Backend Setup (Node.js + SQL Server)

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your database credentials

# Setup SQL Server database
# Run database/schema.sql in your SQL Server

# Start development server
npm run dev
```

**Backend API will be available at:**
- API Base: http://localhost:3000/api/v1
- Documentation: http://localhost:3000/api-docs
- Health Check: http://localhost:3000/health

Youtube “Hỏi Dân IT” : https://www.youtube.com/@hoidanit

Tiktok “Hỏi Dân IT” :  https://www.tiktok.com/@hoidanit

Fanpage “Hỏi Dân IT” : https://www.facebook.com/askITwithERIC/

Udemy Hỏi Dân IT: https://www.udemy.com/user/eric-7039/

===

Các bước cài đặt: (chế độ development)
1. clone code
2. cài đặt thư viện: npm i
3. Update file .env (nếu cần thiết)
4. Chạy dự án:  npm start | hoặc | npm run dev 
