import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("❌ Eror: Variabel lingkungan DATABASE_URL tidak ditemukan di .env atau .env.local");
  process.exit(1);
}

const client = postgres(databaseUrl, { max: 1 });
const db = drizzle(client, { schema });

async function main() {
  console.log("🌱 Memulai proses seeding data ROMS v2.0...");

  try {
    // ==========================================
    // 1. SEED CATEGORIES
    // ==========================================
    console.log("📦 Mengisi data kategori...");
    const insertedCategories = await db
      .insert(schema.categories)
      .values([
        {
          name: "Makanan Utama",
          slug: "makanan-utama",
          description: "Hidangan berat utama yang lezat, higienis, dan mengenyangkan.",
          sortOrder: 1,
          isActive: true,
        },
        {
          name: "Minuman Penyegar",
          slug: "minuman-penyegar",
          description: "Pilihan minuman dingin dan hangat pelepas dahaga.",
          sortOrder: 2,
          isActive: true,
        },
        {
          name: "Cemilan & Dessert",
          slug: "cemilan-dessert",
          description: "Makanan ringan dan pencuci mulut pendamping santai Anda.",
          sortOrder: 3,
          isActive: true,
        },
      ])
      .onConflictDoNothing()
      .returning();

    // Dapatkan ID kategori yang terbuat atau cari jika sudah ada
    const allCategories = await db.query.categories.findMany();
    const makananCat = allCategories.find((c) => c.slug === "makanan-utama");
    const minumanCat = allCategories.find((c) => c.slug === "minuman-penyegar");
    const cemilanCat = allCategories.find((c) => c.slug === "cemilan-dessert");

    if (!makananCat || !minumanCat || !cemilanCat) {
      throw new Error("Gagal memuat kategori setelah proses insert.");
    }

    // ==========================================
    // 2. SEED MENU ITEMS
    // ==========================================
    console.log("🍔 Mengisi data menu makanan & minuman...");
    await db
      .insert(schema.menuItems)
      .values([
        // MAKANAN UTAMA
        {
          categoryId: makananCat.id,
          name: "Nasi Goreng ROMS Spesial",
          slug: "nasi-goreng-roms-spesial",
          description: "Nasi goreng resep legendaris dengan tambahan telur mata sapi, ayam suwir, acar segar, dan kerupuk udang renyah.",
          price: "28000.00",
          stock: 100,
          isActive: true,
          isFeatured: true,
          sortOrder: 1,
        },
        {
          categoryId: makananCat.id,
          name: "Mie Goreng Jawa Spesial",
          slug: "mie-goreng-jawa-spesial",
          description: "Mie kuning tebal dimasak dengan bumbu rempah tradisional Jawa, kol, sawi, bakso sapi, dan suwiran ayam.",
          price: "24000.00",
          stock: 100,
          isActive: true,
          isFeatured: false,
          sortOrder: 2,
        },
        {
          categoryId: makananCat.id,
          name: "Ayam Bakar Madu Premium",
          slug: "ayam-bakar-madu-premium",
          description: "Ayam pejantan segar dibakar dengan olesan madu murni berkualitas tinggi, disajikan dengan sambal terasi dan lalapan.",
          price: "32000.00",
          stock: 50,
          isActive: true,
          isFeatured: true,
          sortOrder: 3,
        },
        {
          categoryId: makananCat.id,
          name: "Sate Ayam Madura (10 Tusuk)",
          slug: "sate-ayam-madura-10-tusuk",
          description: "Sate daging dada ayam empuk dengan siraman bumbu kacang gurih kental khas Madura, kecap manis, dan irisan bawang merah.",
          price: "26000.00",
          stock: 75,
          isActive: true,
          isFeatured: false,
          sortOrder: 4,
        },

        // MINUMAN PENYEGAR
        {
          categoryId: minumanCat.id,
          name: "Es Teh Manis Selasih",
          slug: "es-teh-manis-selasih",
          description: "Es teh manis jumbo dengan daun mint segar dan biji selasih kaya serat.",
          price: "7000.00",
          stock: -1, // Unlimited
          isActive: true,
          isFeatured: false,
          sortOrder: 1,
        },
        {
          categoryId: minumanCat.id,
          name: "Jus Alpukat Melt Oreo",
          slug: "jus-alpukat-melt-oreo",
          description: "Jus alpukat mentega premium kental dengan topping remahan biskuit Oreo dan saus cokelat lumer di sekeliling gelas.",
          price: "18000.00",
          stock: 30,
          isActive: true,
          isFeatured: true,
          sortOrder: 2,
        },
        {
          categoryId: minumanCat.id,
          name: "Kopi Susu Gula Aren",
          slug: "kopi-susu-gula-aren",
          description: "Kombinasi espresso arabika-robusta, susu segar lembut, dan sirup gula aren organik premium.",
          price: "15000.00",
          stock: -1, // Unlimited
          isActive: true,
          isFeatured: false,
          sortOrder: 3,
        },
        {
          categoryId: minumanCat.id,
          name: "Iced Kyoto Matcha Latte",
          slug: "iced-kyoto-matcha-latte",
          description: "Matcha bubuk asli Kyoto Jepang diseduh dengan susu UHT creamy dingin yang menyegarkan.",
          price: "22000.00",
          stock: 40,
          isActive: true,
          isFeatured: false,
          sortOrder: 4,
        },

        // CEMILAN & DESSERT
        {
          categoryId: cemilanCat.id,
          name: "Kentang Goreng Truffle Cheese",
          slug: "kentang-goreng-truffle-cheese",
          description: "Kentang goreng potongan tebal gurih dengan taburan keju parmesan parut dan aroma minyak truffle mewah.",
          price: "18000.00",
          stock: 100,
          isActive: true,
          isFeatured: false,
          sortOrder: 1,
        },
        {
          categoryId: cemilanCat.id,
          name: "Pisang Goreng Keju Karamel",
          slug: "pisang-goreng-keju-karamel",
          description: "Pisang raja dibalut tepung krispi manis, ditaburi parutan keju cheddar melimpah, dan siraman saus karamel homemade.",
          price: "15000.00",
          stock: 50,
          isActive: true,
          isFeatured: false,
          sortOrder: 2,
        },
      ])
      .onConflictDoNothing();

    console.log("✅ Seeding selesai dengan sukses!");
  } catch (error) {
    console.error("❌ Eror saat melakukan seeding:", error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

main();
