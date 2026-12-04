import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';
import { BorrowStatus } from '@prisma/client';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const book = await tx.book.findUnique({ where: { id: dto.bookId } });
        if (!book) throw new NotFoundException('Book not found');
        if (book.availableCopies < 1) throw new BadRequestException('Book is currently unavailable');

        return tx.borrowRequest.create({
          data: { bookId: dto.bookId, userId },
          include: { book: { include: { genre: true } } },
        });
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

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        book: { include: { genre: true } },
        user: { select: { id: true, email: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: { book: true },
    });
    if (!request) throw new NotFoundException('Borrow request not found');

    if (dto.status === BorrowStatus.APPROVED) {
      if (request.status !== BorrowStatus.PENDING) {
        throw new BadRequestException('Only pending requests can be approved');
      }
      if (request.book.availableCopies < 1) {
        throw new BadRequestException('Book is currently unavailable');
      }

      return this.prisma.$transaction(async (tx) => {
        const updated = await tx.book.updateMany({
          where: { id: request.bookId, availableCopies: { gt: 0 } },
          data: { availableCopies: { decrement: 1 } },
        });
        if (updated.count !== 1) throw new ConflictException('Book is currently unavailable');

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 14);
        return tx.borrowRequest.update({
          where: { id },
          data: { status: BorrowStatus.APPROVED, dueDate },
          include: { book: { include: { genre: true } } },
        });
      });
    }

    if (dto.status === BorrowStatus.REJECTED) {
      if (request.status !== BorrowStatus.PENDING) {
        throw new BadRequestException('Only pending requests can be rejected');
      }
      return this.prisma.borrowRequest.update({
        where: { id },
        data: { status: BorrowStatus.REJECTED },
        include: { book: { include: { genre: true } } },
      });
    }

    if (dto.status === BorrowStatus.RETURNED) {
      if (request.status !== BorrowStatus.APPROVED) {
        throw new BadRequestException('Only approved requests can be returned');
      }
      if (!request.dueDate) throw new BadRequestException('This borrow request has no due date');

      const returnedAt = new Date();
      const fineAmount = calculateFine(request.dueDate, returnedAt, 2);
      return this.prisma.$transaction(async (tx) => {
        await tx.book.update({
          where: { id: request.bookId },
          data: { availableCopies: { increment: 1 } },
        });
        return tx.borrowRequest.update({
          where: { id },
          data: { status: BorrowStatus.RETURNED, returnedAt, fineAmount },
          include: { book: { include: { genre: true } } },
        });
      });
    }

    throw new BadRequestException('Invalid borrow request status');
  }
}
