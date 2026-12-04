ALTER TABLE "SpaceBooking" RENAME TO "Booking";

CREATE TABLE "Space" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    CONSTRAINT "Space_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Space_name_key" ON "Space"("name");

INSERT INTO "Space" ("name")
SELECT DISTINCT "space" FROM "Booking" WHERE "space" <> ''
ON CONFLICT ("name") DO NOTHING;

INSERT INTO "Space" ("name")
VALUES ('Reading Room'), ('Study Room A'), ('Study Room B'), ('Group Study Hall')
ON CONFLICT ("name") DO NOTHING;

ALTER TABLE "Booking" ADD COLUMN "spaceId" INTEGER;

UPDATE "Booking" AS booking
SET "spaceId" = space."id"
FROM "Space" AS space
WHERE booking."space" = space."name";

ALTER TABLE "Booking" ALTER COLUMN "spaceId" SET NOT NULL;
ALTER TABLE "Booking" DROP COLUMN "space";
ALTER TABLE "Booking" RENAME CONSTRAINT "SpaceBooking_userId_fkey" TO "Booking_userId_fkey";
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_spaceId_fkey"
FOREIGN KEY ("spaceId") REFERENCES "Space"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER INDEX "SpaceBooking_userId_idx" RENAME TO "Booking_userId_idx";
ALTER INDEX "SpaceBooking_startTime_endTime_idx" RENAME TO "Booking_startTime_endTime_idx";
CREATE INDEX "Booking_spaceId_idx" ON "Booking"("spaceId");
