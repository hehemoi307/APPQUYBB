const { connectDB, sql } = require("./db");

async function initDb() {
  await connectDB();
  console.log("Initializing database schema...");

  // Users
  await sql.query(`
    IF OBJECT_ID('dbo.Users','U') IS NULL
    CREATE TABLE dbo.Users (
      UserID INT IDENTITY(1,1) PRIMARY KEY,
      Username NVARCHAR(100) NOT NULL UNIQUE,
      Email NVARCHAR(200) NOT NULL UNIQUE,
      FullName NVARCHAR(200) NULL,
      PasswordHash NVARCHAR(500) NOT NULL
    )
  `);

  // Trips
  await sql.query(`
    IF OBJECT_ID('dbo.Trips','U') IS NULL
    CREATE TABLE dbo.Trips (
      TripID INT IDENTITY(1,1) PRIMARY KEY,
      Name NVARCHAR(200) NOT NULL,
      Destination NVARCHAR(200) NULL,
      StartDate DATETIME2 NULL,
      EndDate DATETIME2 NULL,
      Budget DECIMAL(18,2) NULL,
      CreatedByUserID INT NULL,
      Status NVARCHAR(50) DEFAULT 'Sắp tới'
    )
  `);

  // TripMembers
  await sql.query(`
    IF OBJECT_ID('dbo.TripMembers','U') IS NULL
    CREATE TABLE dbo.TripMembers (
      Id INT IDENTITY(1,1) PRIMARY KEY,
      TripID INT NOT NULL,
      UserID INT NOT NULL,
      Role NVARCHAR(50) DEFAULT 'Member'
    )
  `);

  // Expenses
  await sql.query(`
    IF OBJECT_ID('dbo.Expenses','U') IS NULL
    CREATE TABLE dbo.Expenses (
      ExpenseID INT IDENTITY(1,1) PRIMARY KEY,
      TripID INT NOT NULL,
      Amount DECIMAL(18,2) NOT NULL,
      PayerUserID INT NOT NULL,
      Note NVARCHAR(1000) NULL,
      PhotoURL NVARCHAR(1000) NULL,
      CreatedAt DATETIME2 DEFAULT SYSUTCDATETIME()
    )
  `);

  // ExpenseSplits
  await sql.query(`
    IF OBJECT_ID('dbo.ExpenseSplits','U') IS NULL
    CREATE TABLE dbo.ExpenseSplits (
      Id INT IDENTITY(1,1) PRIMARY KEY,
      ExpenseID INT NOT NULL,
      UserID INT NOT NULL,
      AmountOwed DECIMAL(18,2) NOT NULL
    )
  `);

  // Settlements
  await sql.query(`
    IF OBJECT_ID('dbo.Settlements','U') IS NULL
    CREATE TABLE dbo.Settlements (
      SettlementID INT IDENTITY(1,1) PRIMARY KEY,
      FromUserID INT NOT NULL,
      ToUserID INT NOT NULL,
      Amount DECIMAL(18,2) NOT NULL,
      Status NVARCHAR(50) DEFAULT 'Pending',
      TripID INT NULL,
      CreatedAt DATETIME2 DEFAULT SYSUTCDATETIME()
    )
  `);

  // Todos (for the todo frontend)
  await sql.query(`
    IF OBJECT_ID('dbo.Todos','U') IS NULL
    CREATE TABLE dbo.Todos (
      TodoID INT IDENTITY(1,1) PRIMARY KEY,
      Title NVARCHAR(500) NOT NULL,
      Completed BIT DEFAULT 0,
      CreatedAt DATETIME2 DEFAULT SYSUTCDATETIME(),
      UpdatedAt DATETIME2 NULL
    )
  `);

  console.log("Database schema check complete.");
}

module.exports = { initDb };
