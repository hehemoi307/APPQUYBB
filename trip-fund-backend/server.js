// Clean server that uses centralized DB helper and creates missing tables
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const { connectDB, sql } = require("./src/config/db");
const { initDb } = require("./src/config/initDb");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("Chào sếp, API server đã sẵn sàng!"));

app.get("/api/testdb", async (req, res) => {
  try {
    const result = await sql.query`SELECT TOP 5 * FROM Users`;
    res.json(result.recordset);
  } catch (err) {
    res
      .status(500)
      .send(
        "Lỗi truy vấn DB: " + (err && err.message ? err.message : String(err))
      );
  }
});

// --- Auth: register/login (simple, compatible with previous behavior)
app.post("/api/auth/register", async (req, res) => {
  const { username, password, email, fullName } = req.body;
  if (!username || !password || !email)
    return res
      .status(400)
      .json({ message: "username, password and email are required" });
  try {
    const checkUser =
      await sql.query`SELECT * FROM Users WHERE Username = ${username} OR Email = ${email}`;
    if (checkUser.recordset.length > 0)
      return res
        .status(409)
        .json({ message: "Username or Email already used" });
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);
    const result =
      await sql.query`INSERT INTO Users (Username, Email, FullName, PasswordHash) OUTPUT INSERTED.* VALUES (${username}, ${email}, ${fullName}, ${hashed})`;
    const newUser = result.recordset[0];
    delete newUser.PasswordHash;
    res.status(201).json({ message: "Registered", user: newUser });
  } catch (err) {
    console.error("[AUTH] register error", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res
      .status(400)
      .json({ message: "username and password are required" });
  try {
    const result =
      await sql.query`SELECT * FROM Users WHERE Username = ${username}`;
    if (result.recordset.length === 0)
      return res.status(401).json({ message: "Invalid credentials" });
    const user = result.recordset[0];
    const match = await bcrypt.compare(password, user.PasswordHash);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });
    delete user.PasswordHash;
    res.status(200).json({ message: "Logged in", user });
  } catch (err) {
    console.error("[AUTH] login error", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// --- Trips: create and list by user
app.post("/api/trips", async (req, res) => {
  const { name, destination, startDate, endDate, budget, createdByUserID } =
    req.body;
  console.log("[TRIPS] create payload:", {
    name,
    destination,
    startDate,
    endDate,
    budget,
    createdByUserID,
  });
  if (!name || !createdByUserID)
    return res
      .status(400)
      .json({ message: "name and createdByUserID required" });
  try {
    const insert =
      await sql.query`INSERT INTO Trips (Name, Destination, StartDate, EndDate, Budget, CreatedByUserID, Status) OUTPUT INSERTED.* VALUES (${name}, ${destination}, ${startDate}, ${endDate}, ${budget}, ${createdByUserID}, ${"Sắp tới"})`;
    const newTrip = insert.recordset[0];
    console.log("[TRIPS] created:", newTrip);
    await sql.query`INSERT INTO TripMembers (TripID, UserID, Role) VALUES (${newTrip.TripID}, ${createdByUserID}, 'Admin')`;
    res.status(201).json(newTrip);
  } catch (err) {
    console.error("[TRIPS] create error", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/api/trips/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const result =
      await sql.query`SELECT T.* FROM Trips T INNER JOIN TripMembers M ON T.TripID = M.TripID WHERE M.UserID = ${userId} ORDER BY T.StartDate DESC`;
    res.json(result.recordset);
  } catch (err) {
    console.error("[TRIPS] list error", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/api/trips/:tripId", async (req, res) => {
  try {
    const { tripId } = req.params;
    const tripResult =
      await sql.query`SELECT * FROM Trips WHERE TripID = ${tripId}`;
    if (tripResult.recordset.length === 0)
      return res.status(404).json({ message: "Trip not found" });
    const trip = tripResult.recordset[0];
    const members =
      await sql.query`SELECT U.UserID, U.Username, M.Role FROM Users U INNER JOIN TripMembers M ON U.UserID = M.UserID WHERE M.TripID = ${tripId}`;
    trip.members = members.recordset;
    res.json(trip);
  } catch (err) {
    console.error("[TRIPS] detail error", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// --- Todos endpoints (v1) to match frontend
app.get("/api/v1/todos", async (req, res) => {
  try {
    const result =
      await sql.query`SELECT TodoID, Title, Completed, CreatedAt, UpdatedAt FROM Todos ORDER BY CreatedAt DESC`;
    res.json(
      result.recordset.map((r) => ({
        id: r.TodoID,
        title: r.Title,
        completed: !!r.Completed,
        createdAt: r.CreatedAt,
        updatedAt: r.UpdatedAt,
      }))
    );
  } catch (err) {
    console.error("[TODOS] list error", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/api/v1/todos", async (req, res) => {
  try {
    const { title, completed = false } = req.body;
    if (!title) return res.status(400).json({ message: "title is required" });
    const insert =
      await sql.query`INSERT INTO Todos (Title, Completed) OUTPUT INSERTED.* VALUES (${title}, ${
        completed ? 1 : 0
      })`;
    const row = insert.recordset[0];
    res.status(201).json({
      id: row.TodoID,
      title: row.Title,
      completed: !!row.Completed,
      createdAt: row.CreatedAt,
    });
  } catch (err) {
    console.error("[TODOS] create error", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.put("/api/v1/todos/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed } = req.body;
    const update =
      await sql.query`UPDATE Todos SET Title = ${title}, Completed = ${
        completed ? 1 : 0
      }, UpdatedAt = SYSUTCDATETIME() OUTPUT INSERTED.* WHERE TodoID = ${id}`;
    if (!update.recordset[0])
      return res.status(404).json({ message: "Not found" });
    const row = update.recordset[0];
    res.json({
      id: row.TodoID,
      title: row.Title,
      completed: !!row.Completed,
      updatedAt: row.UpdatedAt,
    });
  } catch (err) {
    console.error("[TODOS] update error", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.delete("/api/v1/todos/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await sql.query`DELETE FROM Todos WHERE TodoID = ${id}`;
    res.status(204).send();
  } catch (err) {
    console.error("[TODOS] delete error", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Start server after connecting and ensuring tables
async function startServer() {
  try {
    await connectDB();
    console.log("✅ Connected to SQL Server");
    await initDb();
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log(`🚀 API Server listening on ${port}`));
  } catch (err) {
    console.error("❌ Failed to start server", err);
    process.exit(1);
  }
}

startServer();
