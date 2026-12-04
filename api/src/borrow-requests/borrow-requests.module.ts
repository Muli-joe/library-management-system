import { Module } from '@nestjs/common';
import { BorrowRequestsController } from './borrow-requests.controller';
import { BorrowRequestsService } from './borrow-requests.service';
import { RolesGuard } from '../auth/roles.guard';

@Module({
  controllers: [BorrowRequestsController],
  providers: [BorrowRequestsService, RolesGuard],
})
export class BorrowRequestsModule {}
