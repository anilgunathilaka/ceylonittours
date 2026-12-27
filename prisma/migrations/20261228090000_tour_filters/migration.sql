-- AlterTable
ALTER TABLE "tour_packages" ADD COLUMN     "filterDurations" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "filterFeatures" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "filterInterests" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "filterStartTimes" TEXT[] DEFAULT ARRAY[]::TEXT[];
