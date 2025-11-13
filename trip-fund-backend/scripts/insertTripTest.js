const path = require("path");
const { connectDB, sql } = require(path.join(
  __dirname,
  "..",
  "src",
  "config",
  "db"
));

(async function run() {
  try {
    await connectDB();
    console.log("Connected to DB, inserting test trip...");
    const name = "Test Trip from assistant " + new Date().toISOString();
    const destination = "Hanoi";
    const startDate = "2025-12-01";
    const endDate = "2025-12-05";
    const budget = 1000000;
    const createdByUserID = 1; // assume demo user id

    const insert =
      await sql.query`INSERT INTO Trips (Name, Destination, StartDate, EndDate, Budget, CreatedByUserID, Status) OUTPUT INSERTED.* VALUES (${name}, ${destination}, ${startDate}, ${endDate}, ${budget}, ${createdByUserID}, ${"Sắp tới"})`;
    const newTrip = insert.recordset[0];
    console.log("Inserted trip:", newTrip);

    await sql.query`INSERT INTO TripMembers (TripID, UserID, Role) VALUES (${newTrip.TripID}, ${createdByUserID}, 'Admin')`;

    const list =
      await sql.query`SELECT TOP 10 TripID, Name, Destination, StartDate, EndDate, Budget, CreatedByUserID FROM Trips ORDER BY TripID DESC`;
    console.log("Latest trips:", list.recordset);
    process.exit(0);
  } catch (err) {
    console.error(
      "Error inserting trip test:",
      err && err.message ? err.message : err
    );
    process.exit(2);
  }
})();
