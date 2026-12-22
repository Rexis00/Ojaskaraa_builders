-- Phone notifications and payments that fall due when a stage is finished.
-- Only adds; changes nothing that exists.
ALTER TABLE "HomeUpdate" ADD COLUMN "notifiedAt" DATETIME;
ALTER TABLE "HomePayment" ADD COLUMN "stageId" TEXT;
CREATE TABLE "PushSubscription" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "endpoint" TEXT NOT NULL,
    "p256dh" TEXT NOT NULL,
    "auth" TEXT NOT NULL,
    "audience" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "lang" TEXT NOT NULL DEFAULT 'en',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "PushSubscription_endpoint_key" ON "PushSubscription"("endpoint");
CREATE INDEX "PushSubscription_audience_ownerId_idx" ON "PushSubscription"("audience", "ownerId");
-- Updates the client can already see count as announced, so showing an old one again sends nothing.
UPDATE "HomeUpdate" SET "notifiedAt" = "createdAt" WHERE "published" = 1 AND "notifiedAt" IS NULL;
