import { Module } from '@nestjs/common';
import { BookingsModule } from '../bookings/bookings.module';
import { SpaceBookingsController } from './space-bookings.controller';
import { SpaceBookingsService } from './space-bookings.service';
import { RolesGuard } from '../auth/roles.guard';

@Module({
  imports: [BookingsModule],
  controllers: [SpaceBookingsController],
  providers: [SpaceBookingsService, RolesGuard],
})
export class SpaceBookingsModule {}
