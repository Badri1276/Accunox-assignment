let express = require('express');
let cors = require('cors');
let path = require('path');

let dbpath = path.join(__dirname, 'scores.db');

let { open } = require('sqlite');
let sqlite3 = require('sqlite3');

let app = express();
app.use(cors());
app.use(express.json());

let db = null;

let initializeDbAndServer = async () => {
  try {
    db = await open({ filename: dbpath, driver: sqlite3.Database });

    await db.run(`
      CREATE TABLE IF NOT EXISTS scores (
        student_id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_name TEXT NOT NULL,
        score INTEGER NOT NULL
      )
    `);

    // Seed initial data if table is empty
    const existingCount = await db.get(`SELECT COUNT(*) AS count FROM scores`);
    if (existingCount.count === 0) {
      await db.run(`
        INSERT INTO scores (student_name, score) VALUES
        ('Aarav', 88),
        ('Priya', 95),
        ('Rohan', 74),
        ('Ananya', 82),
        ('Vikram', 69)
      `);
    }

    app.listen(3001, () => {
      console.log('Scores server is running at http://localhost:3001/');
    });
  } catch (e) {
    console.log(`DB Error: ${e.message}`);
    process.exit(1);
  }
};

initializeDbAndServer();

// API 1: Get all student scores and average score from the database
app.get('/api/scores', async (request, response) => {
  try {
    const getScoresQuery = `
      SELECT
        *
      FROM
        scores
      ORDER BY
        student_id;`;
    const scoresArray = await db.all(getScoresQuery);

    const totalScore = scoresArray.reduce((sum, item) => sum + item.score, 0);
    const averageScore =
      scoresArray.length > 0 ? Number((totalScore / scoresArray.length).toFixed(2)) : 0;

    response.send({
      averageScore,
      scores: scoresArray
    });
  } catch (e) {
    response.status(500).send({ error: e.message });
  }
});

// API 2: Add a new student score
app.post('/api/scores', async (request, response) => {
  try {
    const { student_name, score } = request.body;
    const insertScoreQuery = `
      INSERT INTO scores (student_name, score)
      VALUES (?, ?);`;
    const dbResponse = await db.run(insertScoreQuery, [student_name, score]);
    response.send({ student_id: dbResponse.lastID, student_name, score });
  } catch (e) {
    response.status(500).send({ error: e.message });
  }
});
