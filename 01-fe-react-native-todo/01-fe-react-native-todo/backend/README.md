# Travel App Backend API

RESTful API server for Travel App with group management, shared wallets, photo gallery, and itinerary planning features.

## 🚀 Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Group Management**: Create and manage travel groups with member roles
- **Shared Wallets**: Track group expenses and split bills
- **Photo Gallery**: Upload and share group photos with likes/comments
- **Itinerary Planning**: Create and manage group travel itineraries
- **SQL Server Database**: Robust data storage with proper relationships
- **File Upload**: Image upload with automatic resizing and optimization
- **API Documentation**: Auto-generated Swagger/OpenAPI docs
- **Security**: Rate limiting, CORS, helmet protection

## 🛠️ Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: Microsoft SQL Server
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer + Sharp for image processing
- **Documentation**: Swagger/OpenAPI
- **Security**: Helmet, CORS, Rate limiting

## 📋 Prerequisites

Before running this project, make sure you have:

- **Node.js** (version 18 or higher)
- **npm** or **yarn**
- **Microsoft SQL Server** (Local instance or cloud)
- **SQL Server Management Studio** (optional, for database management)

## 🔧 Installation & Setup

### 1. Clone and Navigate

```bash
cd backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

#### Option A: Local SQL Server
1. Install SQL Server Developer Edition (free)
2. Install SQL Server Management Studio (SSMS)
3. Create a new database named `TravelAppDB`
4. Run the schema creation script:

```bash
# Execute the SQL schema file in SSMS or sqlcmd
sqlcmd -S localhost -d master -i database/schema.sql
```

#### Option B: Docker SQL Server
```bash
# Run SQL Server in Docker
docker run -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=YourStrongPassword123" \\
   -p 1433:1433 --name sqlserver --hostname sqlserver \\
   -d mcr.microsoft.com/mssql/server:2022-latest

# Wait for container to start, then create database
docker exec -it sqlserver /opt/mssql-tools/bin/sqlcmd \\
   -S localhost -U sa -P YourStrongPassword123 \\
   -Q "CREATE DATABASE TravelAppDB"
```

### 4. Environment Configuration

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your database credentials
```

**Important**: Update these values in `.env`:
- `DB_PASSWORD`: Your SQL Server password
- `JWT_SECRET`: A strong secret key for JWT tokens
- `JWT_REFRESH_SECRET`: Another strong secret for refresh tokens

### 5. Database Migration

```bash
# Run database schema creation
npm run migrate
```

### 6. Start Development Server

```bash
# Development mode (with hot reload)
npm run dev

# Production build and start
npm run build
npm start
```

## 📚 API Documentation

Once the server is running, visit:

- **API Docs**: http://localhost:3000/api-docs
- **Health Check**: http://localhost:3000/health
- **Base API**: http://localhost:3000/api/v1

## 🔐 Authentication

The API uses JWT Bearer tokens for authentication:

```bash
# Register a new user
POST /api/v1/auth/register
{
  "username": "johndoe",
  "email": "john@example.com", 
  "password": "securepassword",
  "full_name": "John Doe"
}

# Login
POST /api/v1/auth/login
{
  "username": "johndoe",
  "password": "securepassword"
}

# Use the returned token in subsequent requests
Authorization: Bearer <your_jwt_token>
```

## 📱 API Endpoints Overview

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout user

### Users
- `GET /api/v1/users/profile` - Get current user profile
- `PUT /api/v1/users/profile` - Update user profile
- `POST /api/v1/users/upload-avatar` - Upload user avatar

### Groups
- `GET /api/v1/groups` - Get user's groups
- `POST /api/v1/groups` - Create new group
- `GET /api/v1/groups/:id` - Get group details
- `PUT /api/v1/groups/:id` - Update group
- `POST /api/v1/groups/:id/join` - Join group
- `POST /api/v1/groups/:id/leave` - Leave group
- `POST /api/v1/groups/:id/invite` - Send group invite

### Shared Wallets
- `GET /api/v1/wallets/group/:groupId` - Get group wallet
- `POST /api/v1/wallets/:id/transactions` - Add transaction
- `GET /api/v1/wallets/:id/transactions` - Get transactions
- `PUT /api/v1/wallets/transactions/:id/approve` - Approve transaction

### Photos
- `GET /api/v1/photos/group/:groupId` - Get group photos
- `POST /api/v1/photos/upload` - Upload photos
- `POST /api/v1/photos/:id/like` - Like/unlike photo
- `POST /api/v1/photos/:id/comment` - Add comment
- `GET /api/v1/photos/:id/comments` - Get photo comments

### Itineraries
- `GET /api/v1/itineraries/group/:groupId` - Get group itineraries
- `POST /api/v1/itineraries` - Create itinerary
- `GET /api/v1/itineraries/:id` - Get itinerary details
- `PUT /api/v1/itineraries/:id` - Update itinerary
- `POST /api/v1/itineraries/:id/activities` - Add activity
- `PUT /api/v1/itineraries/activities/:id` - Update activity

## 🗂️ Project Structure

```
backend/
├── src/
│   ├── config/          # Database and app configuration
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware (auth, validation, etc.)
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── services/        # Business logic services
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   └── server.ts        # Main server file
├── database/
│   └── schema.sql       # Database schema
├── uploads/             # File uploads directory
├── .env.example         # Environment variables template
├── .env                 # Environment variables (create from example)
├── package.json         # Dependencies and scripts
└── tsconfig.json        # TypeScript configuration
```

## 🔧 Development

### Available Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build for production
npm start           # Start production server
npm run migrate     # Run database migrations
npm run lint        # Run ESLint
npm test           # Run tests
```

### Database Management

```bash
# Connect to database using sqlcmd
sqlcmd -S localhost -U sa -P YourStrongPassword123 -d TravelAppDB

# Or use SQL Server Management Studio (SSMS)
# Server: localhost
# Authentication: SQL Server Authentication
# Login: sa
# Password: YourStrongPassword123
```

## 🚀 Deployment

### Environment Variables for Production

```env
NODE_ENV=production
PORT=3000
DB_SERVER=your-production-db-server
DB_DATABASE=TravelAppDB
DB_USERNAME=your-db-user
DB_PASSWORD=your-secure-db-password
JWT_SECRET=your-very-secure-jwt-secret
JWT_REFRESH_SECRET=your-very-secure-refresh-secret
CORS_ORIGIN=https://your-frontend-domain.com
```

### Docker Deployment

```dockerfile
# Build image
docker build -t travel-app-backend .

# Run container
docker run -p 3000:3000 --env-file .env travel-app-backend
```

## 📊 Monitoring & Logging

- **Health Check**: GET `/health` - Returns server status and uptime
- **Request Logging**: Morgan middleware logs all HTTP requests
- **Error Handling**: Centralized error handling with proper HTTP status codes

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Prevents abuse with configurable limits
- **CORS**: Cross-origin resource sharing protection
- **Helmet**: Security headers and vulnerability protection
- **Input Validation**: Request validation and sanitization
- **SQL Injection Protection**: Parameterized queries

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support and questions:
- Email: support@travelapp.com
- Documentation: http://localhost:3000/api-docs
- Issues: Create an issue in the repository

---

**Happy Coding! 🚀**