import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);
    if (Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime())) {
      throw new BadRequestException('Invalid booking time');
    }
    if (endTime <= startTime) {
      throw new BadRequestException('End time must be after start time');
    }
    if (startTime < new Date()) {
      throw new BadRequestException('Booking time cannot be in the past');
    }

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const space = await tx.space.findUnique({ where: { name: dto.space } });
          if (!space) throw new NotFoundException('Space not found');

          const conflicting = await tx.booking.findFirst({
            where: {
              spaceId: space.id,
              status: BookingStatus.CONFIRMED,
              startTime: { lt: endTime },
              endTime: { gt: startTime },
            },
          });
          if (conflicting) {
            throw new ConflictException(
              'This space is already booked for the selected time',
            );
          }

          const booking = await tx.booking.create({
            data: { userId, spaceId: space.id, startTime, endTime },
            include: { space: { select: { name: true } } },
          });
          return { ...booking, space: booking.space.name };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if ((error as { code?: string }).code === 'P2034') {
        throw new ConflictException(
          'This space is already booked for the selected time',
        );
      }
      throw error;
    }
  }

  async findForUser(userId: number) {
    const bookings = await this.prisma.booking.findMany({
      where: { userId },
      include: { space: { select: { name: true } } },
      orderBy: { startTime: 'asc' },
    });
    return bookings.map(({ space, ...booking }) => ({
      ...booking,
      space: space.name,
    }));
  }

  async findAll() {
    const bookings = await this.prisma.booking.findMany({
      include: {
        space: { select: { name: true } },
        user: { select: { id: true, email: true, role: true } },
      },
      orderBy: { startTime: 'asc' },
    });
    return bookings.map(({ space, ...booking }) => ({
      ...booking,
      space: space.name,
    }));
  }

  async cancel(id: number) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('Booking is already cancelled');
    }
    const cancelled = await this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
      include: { space: { select: { name: true } } },
    });
    return { ...cancelled, space: cancelled.space.name };
  }
}
