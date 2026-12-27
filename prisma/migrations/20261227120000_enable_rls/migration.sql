-- Supabase exposes every table in "public" through its Data API. Turn on Row Level Security with no
-- policies, so the API's public roles (anon, authenticated) can read and write nothing.
-- The app is unaffected: Prisma connects as the table owner, which RLS does not restrict.
-- Every new table needs its own ENABLE ROW LEVEL SECURITY (checked by tests/integration/rls.test.ts).
ALTER TABLE "accounts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "availability_blocks" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "availability_rules" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "blog_posts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "booking_messages" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "booking_status_history" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "bookings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "destinations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "experiences" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "package_views" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "review_votes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "reviews" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "special_offers" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "testimonials" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "tour_options" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "tour_packages" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "wishlist_items" ENABLE ROW LEVEL SECURITY;

-- Prisma's own history table; it does not exist in the shadow database
ALTER TABLE IF EXISTS "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
