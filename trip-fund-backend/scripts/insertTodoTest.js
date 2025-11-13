const path = require("path");
// ensure correct cwd for require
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
    console.log("Connected to DB, inserting test todo...");
    const title = "Test from assistant " + new Date().toISOString();
    const completed = 0;
    const insert =
      await sql.query`INSERT INTO Todos (Title, Completed) OUTPUT INSERTED.* VALUES (${title}, ${completed})`;
    const row = insert.recordset[0];
    console.log("Inserted:", {
      TodoID: row.TodoID,
      Title: row.Title,
      Completed: row.Completed,
      CreatedAt: row.CreatedAt,
    });
    const list =
      await sql.query`SELECT TOP 10 TodoID, Title, Completed, CreatedAt FROM Todos ORDER BY CreatedAt DESC`;
    console.log("Latest todos:", list.recordset);
    process.exit(0);
  } catch (err) {
    console.error(
      "Error inserting todo test:",
      err && err.message ? err.message : err
    );
    process.exit(2);
  }
})();
