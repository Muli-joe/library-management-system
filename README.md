# Library Management System

Data layer for a library's book catalog, built with NestJS, Prisma and PostgreSQL.

## Setup

```bash
cd api
npm install
cp .env.example .env        # add your PostgreSQL connection string
npx prisma migrate dev --name init
npx prisma db seed
```

## Schema Decisions

**Why `Book` references `Genre` instead of embedding it.**
Each `Book` stores a `genreId` foreign key with a `@relation` to the `Genre` table rather than copying genre data into the book row.

- **Single source of truth:** a genre's name lives in one row. Renaming "Sci-Fi" to "Science Fiction" is one update, not a rewrite of every book.
- **No inconsistency:** embedding free-text genres invites typos and duplicates ("Mystery", "mystery", "Mysteries") that break filtering and reporting.
- **Efficient queries:** listing all books in a genre, or counting books per genre, is an indexed lookup on `genreId`.
- **Integrity enforced by the database:** the foreign key prevents a book from pointing at a genre that doesn't exist.
- **Extensible:** genres can gain their own fields (description, shelf location) without touching `Book`.

**Roles as an enum.** `Role` (`PATRON`, `LIBRARIAN`) is a Prisma enum, so the database only accepts valid values. New users default to `PATRON`.

**Reviews (stretch).** `Review` links `Book` and `User` with a unique `(bookId, userId)` pair, so a patron can review a book only once.

## Prisma vs. a document database

In a document database like MongoDB, the natural instinct is to embed the genre inside each book document, trading duplication for fewer reads. Prisma with PostgreSQL pushes you toward normalized tables with explicit relations and foreign keys, so the schema enforces consistency instead of the application code having to.