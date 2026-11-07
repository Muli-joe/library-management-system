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

Book references Genre via a `genreId` foreign key rather than embedding the
genre name directly, because many books share one genre and genres are
managed independently (renaming a genre should not require updating every
book).

- **Single source of truth:** a genre's name lives in one row, so a rename is one update.
- **No inconsistency:** free-text genres invite typos and duplicates ("Mystery" vs "mystery").
- **Efficient queries:** listing or counting books per genre is an indexed lookup on `genreId`.
- **Integrity enforced by the database:** the foreign key rejects a book pointing at a genre that doesn't exist.

User stores a `role` field using a `Role` enum so Postgres and TypeScript both
reject any value other than PATRON or LIBRARIAN. New users default to PATRON.

Book keeps `totalCopies` and `availableCopies` so the catalog can later track
how many copies are on the shelf versus borrowed.

**Reviews (stretch).** `Review` links `Book` and `User` (`bookId`, `userId`,
`rating`, `comment`), with a unique `(bookId, userId)` pair so a patron can
review a book only once.

## Prisma vs. a document database

In a document database like MongoDB the natural instinct is to embed the genre
inside each book document, trading duplication for fewer reads. Prisma with
PostgreSQL pushes you toward normalized tables with explicit relations and
foreign keys, so the schema enforces consistency instead of application code.

## Project Structure

```
library-management-system/
├── README.md
└── api/
    ├── .env.example                  # DATABASE_URL placeholder
    ├── prisma/
    │   ├── schema.prisma             # Role enum, User, Genre, Book, Review
    │   ├── seed.ts                   # 4 genres, 16 books
    │   └── migrations/               # init migration
    └── src/
        └── prisma/
            ├── prisma.service.ts     # extends PrismaClient, $connect in onModuleInit
            └── prisma.module.ts
```