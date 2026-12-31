-- CreateTable
CREATE TABLE "enquiries" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "travelDate" DATE,
    "message" TEXT NOT NULL,
    "handledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "enquiries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "enquiries_handledAt_createdAt_idx" ON "enquiries"("handledAt", "createdAt");

-- Keep Supabase's public Data API out (see 20261227120000_enable_rls)
ALTER TABLE "enquiries" ENABLE ROW LEVEL SECURITY;
