import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const catalog: Record<
    string,
    { title: string; author: string; year: number }[]
> = {
    'Science Fiction': [
        { title: 'Dune', author: 'Frank Herbert', year: 1965 },
        { title: 'Neuromancer', author: 'William Gibson', year: 1984 },
        {
        title: 'The Left Hand of Darkness',
        author: 'Ursula K. Le Guin',
        year: 1969,
    },
    { title: 'Foundation', author: 'Isaac Asimov', year: 1951 },
],
    Fantasy: [
    { title: 'The Hobbit', author: 'J.R.R. Tolkien', year: 1937 },
    { title: 'A Wizard of Earthsea', author: 'Ursula K. Le Guin', year: 1968 },
    { title: 'The Name of the Wind', author: 'Patrick Rothfuss', year: 2007 },
    { title: 'Mistborn', author: 'Brandon Sanderson', year: 2006 },
],
    Mystery: [
    {
        title: 'And Then There Were None',
        author: 'Agatha Christie',
        year: 1939,
    },
    {
        title: 'The Hound of the Baskervilles',
        author: 'Arthur Conan Doyle',
        year: 1902,
    },
    { title: 'Gone Girl', author: 'Gillian Flynn', year: 2012 },
    { title: 'The Big Sleep', author: 'Raymond Chandler', year: 1939 },
],
    'Non-Fiction': [
    { title: 'Sapiens', author: 'Yuval Noah Harari', year: 2011 },
    {
        title: 'The Immortal Life of Henrietta Lacks',
        author: 'Rebecca Skloot',
        year: 2010,
    },
    { title: 'Educated', author: 'Tara Westover', year: 2018 },
    { title: 'Things Fall Apart', author: 'Chinua Achebe', year: 1958 },
],
};

const slugify = (s: string) =>
s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

let isbnCounter = 0;
const nextIsbn = () => `978-1-0000-${String(++isbnCounter).padStart(4, '0')}-0`;

async function main() {
    await prisma.review.deleteMany();
    await prisma.book.deleteMany();
    await prisma.genre.deleteMany();

for (const [genreName, books] of Object.entries(catalog)) {
    await prisma.genre.create({
        data: {
        name: genreName,
        slug: slugify(genreName),
        books: {
            create: books.map((b) => ({
            title: b.title,
            author: b.author,
            isbn: nextIsbn(),
            publishedYear: b.year,
            totalCopies: 3,
            availableCopies: 3,
        })),
        },
    },
    });
}

await prisma.user.upsert({
    where: { email: 'librarian@example.com' },
    update: {},
    create: {
    email: 'librarian@example.com',
    name: 'Head Librarian',
    role: 'LIBRARIAN',
    },
});
await prisma.user.upsert({
    where: { email: 'patron@example.com' },
    update: {},
    create: {
    email: 'patron@example.com',
    name: 'Sample Patron',
    role: 'PATRON',
    },
});

console.log(
    `Seeded ${Object.keys(catalog).length} genres and ${await prisma.book.count()} books.`,
);
}

main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
.finally(() => prisma.$disconnect());
