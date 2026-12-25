# AccuKnox AI Security Engineer Trainee - Technical Assignment

Name: Badri Narayana Cherukumalli
Date: 25 December 2026

## Problem 1 - Books API with SQLite

A Node.js Express API that fetches books from the Open Library Search API, stores them in a SQLite database, and exposes the saved records at /api/books.

Run:
npm install
node books_api.js
Then open http://localhost:3000/api/books

## Problem 2 - Student scores API and React bar chart

An Express server on port 3001 serving /api/scores, and a React + Recharts frontend that renders the scores as a bar chart with the class average shown as a dashed line.

Run the backend:
cd scores-backend
npm install
node scores_server.js

Run the frontend (second terminal):
cd scores-ui
npm install
npm run dev
Then open http://localhost:5173

## Problem 3 - CSV import into SQLite

A Python script that reads users.csv, validates each row and inserts the valid rows into a SQLite users table. Invalid rows are skipped.

Run:
cd task3-csv-import
python import_users.py

Files:
users.csv - clean data
users_test.csv - edge case data (duplicate email, invalid email, empty name)
