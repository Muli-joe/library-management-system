import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

export interface FindBooksParams {
  genreId?: number;
  search?: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ genreId, search, page = 1, limit = 10 }: FindBooksParams) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const term = search?.trim();

    // Build the Prisma where clause from genreId / search
    const where = {
      ...(genreId !== undefined && { genreId }),
      ...(term && {
        OR: [
          { title: { contains: term, mode: 'insensitive' as const } },
          { author: { contains: term, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where,
        include: { genre: true },
        orderBy: { id: 'asc' },
        skip: (safePage - 1) * safeLimit, // pagination
        take: safeLimit,
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });
    if (!book) throw new NotFoundException(`Book ${id} not found`);
    return book;
  }

  async create(dto: CreateBookDto) {
    await this.assertGenreExists(dto.genreId);
    try {
      return await this.prisma.book.create({
        data: {
          title: dto.title,
          author: dto.author,
          isbn: dto.isbn,
          description: dto.description ?? `${dto.title} by ${dto.author}.`,
          coverImage: dto.coverImage,
          totalCopies: dto.totalCopies,
          availableCopies: dto.totalCopies,
          genreId: dto.genreId,
        },
        include: { genre: true },
      });
    } catch (e) {
      this.rethrow(e);
    }
  }

  async update(id: number, dto: UpdateBookDto) {
    const existing = await this.findOne(id);
    if (dto.genreId !== undefined) await this.assertGenreExists(dto.genreId);

    // Keep availableCopies consistent when the total changes
    let availableCopies: number | undefined;
    if (dto.totalCopies !== undefined) {
      const delta = dto.totalCopies - existing.totalCopies;
      availableCopies = Math.max(0, existing.availableCopies + delta);
    }

    try {
      return await this.prisma.book.update({
        where: { id },
        data: { ...dto, availableCopies },
        include: { genre: true },
      });
    } catch (e) {
      this.rethrow(e);
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.book.delete({ where: { id } });
  }

  private async assertGenreExists(genreId: number) {
    const genre = await this.prisma.genre.findUnique({ where: { id: genreId } });
    if (!genre) throw new BadRequestException(`Genre ${genreId} does not exist`);
  }

  private rethrow(e: unknown): never {
    if ((e as { code?: string })?.code === 'P2002') {
      throw new ConflictException('A book with that ISBN already exists');
    }
    throw e;
  }
}
