import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const genreNames = ['Fantasy', 'Science Fiction', 'Mystery', 'Biography'];

const sampleBooks = [
  { title: 'The Hobbit', author: 'J.R.R. Tolkien', genre: 'Fantasy' },
  {
    title: 'A Wizard of Earthsea',
    author: 'Ursula K. Le Guin',
    genre: 'Fantasy',
  },
  {
    title: 'The Name of the Wind',
    author: 'Patrick Rothfuss',
    genre: 'Fantasy',
  },
  { title: 'Mistborn', author: 'Brandon Sanderson', genre: 'Fantasy' },
  { title: 'Dune', author: 'Frank Herbert', genre: 'Science Fiction' },
  { title: 'Neuromancer', author: 'William Gibson', genre: 'Science Fiction' },
  {
    title: 'The Left Hand of Darkness',
    author: 'Ursula K. Le Guin',
    genre: 'Science Fiction',
  },
  { title: 'Foundation', author: 'Isaac Asimov', genre: 'Science Fiction' },
  { title: 'The Big Sleep', author: 'Raymond Chandler', genre: 'Mystery' },
  {
    title: 'And Then There Were None',
    author: 'Agatha Christie',
    genre: 'Mystery',
  },
  {
    title: 'The Hound of the Baskervilles',
    author: 'Arthur Conan Doyle',
    genre: 'Mystery',
  },
  { title: 'Gone Girl', author: 'Gillian Flynn', genre: 'Mystery' },
  { title: 'Educated', author: 'Tara Westover', genre: 'Biography' },
  {
    title: 'Long Walk to Freedom',
    author: 'Nelson Mandela',
    genre: 'Biography',
  },
  {
    title: 'The Diary of a Young Girl',
    author: 'Anne Frank',
    genre: 'Biography',
  },
  { title: 'Born a Crime', author: 'Trevor Noah', genre: 'Biography' },
];

async function main() {
  // Clear in dependency order so the seed can be re-run safely
  await prisma.review.deleteMany();
  await prisma.book.deleteMany();
  await prisma.genre.deleteMany();

  const genres = await Promise.all(
    genreNames.map((name) =>
      prisma.genre.create({
        data: { name, slug: name.toLowerCase().replace(/\s+/g, '-') },
      }),
    ),
  );

  let isbnCounter = 0;
  for (const book of sampleBooks) {
    const genre = genres.find((g) => g.name === book.genre)!;
    await prisma.book.create({
      data: {
        title: book.title,
        author: book.author,
        isbn: `978${String(1000000000 + ++isbnCounter)}`,
        description: `${book.title} by ${book.author}.`,
        totalCopies: 3,
        availableCopies: 3,
        genreId: genre.id,
      },
    });
  }

  // Placeholder hashes only; real hashing (e.g. bcrypt) comes with auth.
  await prisma.user.upsert({
    where: { email: 'librarian@example.com' },
    update: {},
    create: {
      email: 'librarian@example.com',
      password: 'placeholder-not-a-real-hash',
      role: 'LIBRARIAN',
    },
  });
  await prisma.user.upsert({
    where: { email: 'patron@example.com' },
    update: {},
    create: {
      email: 'patron@example.com',
      password: 'placeholder-not-a-real-hash',
      role: 'PATRON',
    },
  });

  console.log(
    `Seeded ${genres.length} genres and ${await prisma.book.count()} books.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
