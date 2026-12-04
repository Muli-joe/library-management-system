-- Rename the primary key after the legacy SpaceBooking table becomes Booking.
ALTER TABLE "Booking" RENAME CONSTRAINT "SpaceBooking_pkey" TO "Booking_pkey";
