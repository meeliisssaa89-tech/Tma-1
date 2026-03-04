
import { neon } from "@neondatabase/serverless";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("❌ DATABASE_URL environment variable is not set!");
  process.exit(1);
}

console.log("🔗 Connecting to database...");
console.log("📦 Database URL:", DATABASE_URL.substring(0, 50) + "...");

const sql = neon(DATABASE_URL);

async function migrate() {
  console.log("\n🔄 Starting Free Gift migration...\n");

  try {
    // Drop existing tables if they exist (for clean migration)
    console.log("🗑️  Dropping existing tables (if any)...");
    await sql`DROP TABLE IF EXISTS free_gift_progress CASCADE`;
    await sql`DROP TABLE IF EXISTS free_gift_settings CASCADE`;
    console.log("✅ Old tables dropped\n");

    // Create free_gift_settings table
    console.log("📋 Creating free_gift_settings table...");
    await sql`
      CREATE TABLE free_gift_settings (
        id SERIAL PRIMARY KEY,
        reward_points INTEGER NOT NULL DEFAULT 5000,
        friends_required INTEGER NOT NULL DEFAULT 0,
        ads_required INTEGER NOT NULL DEFAULT 0,
        ad_reward_points INTEGER NOT NULL DEFAULT 100,
        is_active BOOLEAN NOT NULL DEFAULT true,
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;
    console.log("✅ Created free_gift_settings table\n");

    // Create free_gift_progress table
    console.log("📋 Creating free_gift_progress table...");
    await sql`
      CREATE TABLE free_gift_progress (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        ads_watched INTEGER NOT NULL DEFAULT 0,
        has_claimed BOOLEAN NOT NULL DEFAULT false,
        claimed_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        UNIQUE(user_id)
      )
    `;
    console.log("✅ Created free_gift_progress table\n");

    // Insert default settings
    console.log("📝 Inserting default settings...");
    await sql`
      INSERT INTO free_gift_settings (reward_points, friends_required, ads_required, ad_reward_points, is_active)
      VALUES (5000, 0, 10, 100, true)
    `;
    console.log("✅ Inserted default Free Gift settings\n");

    // Verify tables were created
    console.log("🔍 Verifying tables...");
    const settingsCheck = await sql`SELECT COUNT(*) as count FROM free_gift_settings`;
    const progressCheck = await sql`SELECT COUNT(*) as count FROM free_gift_progress`;
    
    console.log(`   - free_gift_settings: ${settingsCheck[0].count} row(s)`);
    console.log(`   - free_gift_progress: ${progressCheck[0].count} row(s)\n`);

    console.log("🎉 Free Gift migration completed successfully!\n");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Migration failed with error:");
    console.error(error);
    process.exit(1);
  }
}

migrate();
