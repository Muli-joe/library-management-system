import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException('Book not found');
    if (book.availableCopies < 1) throw new BadRequestException('Book is currently unavailable');

    try {
      return await this.prisma.borrowRequest.create({
        data: { bookId: dto.bookId, userId },
        include: { book: { include: { genre: true } } },
      });
    } catch (error) {
      if ((error as { code?: string }).code === 'P2002') {
        throw new ConflictException('A borrow request already exists for this book');
      }
      throw error;
    }
  }

  findForUser(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: { include: { genre: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }
}
