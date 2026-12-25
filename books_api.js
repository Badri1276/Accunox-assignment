let express = require('express');
let path = require('path');

let dbpath = path.join(__dirname,'goodreads.db');

let {open} = require('sqlite');
let sqlite3= require('sqlite3');

let app = express();
app.use(express.json());

let db=null;

let initializeDbAndServer = async () => {
    try{
        db = await open({filename: dbpath, driver: sqlite3.Database});

        await db.run(`
            CREATE TABLE IF NOT EXISTS books (
                book_id INTEGER PRIMARY KEY AUTOINCREMENT,
                open_library_key TEXT UNIQUE,
                title TEXT NOT NULL,
                author TEXT,
                publish_year INTEGER
            )
        `);

        app.listen(3000,()=>{console.log("server is running at http://localhost:3000/")})
    }catch(e){
        console.log(`DB Error: ${e.message}`)
        process.exit(1);
    }
};

initializeDbAndServer();

// API 1: Get books from external REST API


app.get("/api/books/sync", async (request, response) => {
    

    const res = await fetch("https://openlibrary.org/search.json?q=python&limit=20&fields=key,title,author_name,first_publish_year");
    const data = await res.json();

    for (const book of data.docs) {
  await db.run(
    "INSERT OR IGNORE INTO books (open_library_key, title, author, publish_year) VALUES (?, ?, ?, ?)",
    [book.key, book.title, (book.author_name || []).join(", "), book.first_publish_year || null]
  );
}

  const getBooksQuery = `
    SELECT
      *
    FROM
      books
    ORDER BY
      book_id;`;
  const booksArray = await db.all(getBooksQuery);
  response.send(booksArray);
});

// Get books from the database
app.get("/api/books", async (request, response) => {
    const getBooksQuery = `SELECT * FROM books ORDER BY book_id;`;
    const booksArray = async ()=> await db.all(getBooksQuery);
    response.send(await booksArray());
});