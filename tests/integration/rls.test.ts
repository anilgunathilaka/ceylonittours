import { describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";

describe("row level security", () => {
  it("is on for every public table, so Supabase's public API cannot reach them", async () => {
    const tables = await prisma.$queryRaw<{ name: string; rls: boolean }[]>`
      SELECT relname::text AS name, relrowsecurity AS rls
      FROM pg_class
      WHERE relnamespace = 'public'::regnamespace AND relkind IN ('r', 'p')`;
    expect(tables.length).toBeGreaterThan(0);
    expect(tables.filter((table) => !table.rls).map((table) => table.name)).toEqual([]);
  });
});
