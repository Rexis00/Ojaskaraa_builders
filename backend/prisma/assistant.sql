-- Three levels of login (main account > business owner > clients) and the "Ojaskaraa Assistant" requests.
-- Run once on the live database before the code that uses it goes live. It only adds; nothing is removed.

ALTER TABLE "AdminUser" ADD COLUMN "name" TEXT NOT NULL DEFAULT '';
ALTER TABLE "AdminUser" ADD COLUMN "sessionEpoch" INTEGER NOT NULL DEFAULT 0;

-- Every login that exists today belongs to the person who runs the site.
UPDATE "AdminUser" SET "role" = 'main' WHERE "role" <> 'admin';

CREATE TABLE "AssistantRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fromId" TEXT NOT NULL,
    "fromName" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'new',
    "reply" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "doneAt" DATETIME
);

CREATE TABLE "AssistantPhoto" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "requestId" TEXT NOT NULL,
    "data" BLOB NOT NULL,
    "thumb" BLOB NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "AssistantPhoto_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "AssistantRequest" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "AssistantRequest_fromId_createdAt_idx" ON "AssistantRequest"("fromId", "createdAt");
CREATE INDEX "AssistantRequest_status_createdAt_idx" ON "AssistantRequest"("status", "createdAt");
CREATE INDEX "AssistantPhoto_requestId_idx" ON "AssistantPhoto"("requestId");
