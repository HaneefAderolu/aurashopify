import { db, productsTable } from "@workspace/db";

const products = [
  {
    name: "Premium Wireless Headphones",
    description: "Experience crystal-clear audio with our premium wireless headphones. Features active noise cancellation, 30-hour battery life, and ultra-comfortable ear cushions.",
    price: "149.99",
    compareAtPrice: "199.99",
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&q=80",
    ],
    category: "Electronics",
    tags: ["audio", "wireless", "headphones"],
    inventory: 45,
    rating: "4.8",
    reviewCount: 312,
    featured: true,
  },
  {
    name: "Minimalist Leather Watch",
    description: "A timeless piece crafted from genuine leather and stainless steel. Perfect for both casual and formal occasions. Water-resistant up to 50 meters.",
    price: "249.00",
    compareAtPrice: "329.00",
    imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
      "https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?w=600&q=80",
    ],
    category: "Accessories",
    tags: ["watch", "leather", "minimalist"],
    inventory: 28,
    rating: "4.7",
    reviewCount: 187,
    featured: true,
  },
  {
    name: "Organic Cotton Tote Bag",
    description: "Eco-friendly tote bag made from 100% organic cotton. Spacious enough for groceries, books, or everyday essentials. Machine washable.",
    price: "29.99",
    compareAtPrice: null,
    imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80",
    ],
    category: "Bags",
    tags: ["eco-friendly", "cotton", "tote"],
    inventory: 120,
    rating: "4.5",
    reviewCount: 94,
    featured: false,
  },
  {
    name: "Mechanical Keyboard",
    description: "Tactile and responsive mechanical keyboard with RGB backlighting. Features Cherry MX switches, aluminum frame, and programmable keys.",
    price: "189.99",
    compareAtPrice: "219.99",
    imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80",
    ],
    category: "Electronics",
    tags: ["keyboard", "mechanical", "gaming"],
    inventory: 62,
    rating: "4.9",
    reviewCount: 458,
    featured: true,
  },
  {
    name: "Ceramic Coffee Mug Set",
    description: "Set of 4 hand-crafted ceramic mugs. Each mug holds 12 oz and is dishwasher and microwave safe. Available in a beautiful earthy tone palette.",
    price: "54.99",
    compareAtPrice: "74.99",
    imageUrl: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80",
    ],
    category: "Home & Kitchen",
    tags: ["ceramic", "coffee", "kitchen"],
    inventory: 85,
    rating: "4.6",
    reviewCount: 203,
    featured: false,
  },
  {
    name: "Running Shoes Pro",
    description: "Engineered for performance. These lightweight running shoes feature responsive foam cushioning, breathable mesh upper, and superior grip for any terrain.",
    price: "129.99",
    compareAtPrice: "159.99",
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&q=80",
    ],
    category: "Sports",
    tags: ["running", "shoes", "athletic"],
    inventory: 73,
    rating: "4.7",
    reviewCount: 521,
    featured: true,
  },
  {
    name: "Scented Soy Candle",
    description: "Hand-poured soy wax candles with essential oil blends. Burns for up to 60 hours with a clean, even flame. Available in lavender, vanilla, and sandalwood.",
    price: "34.99",
    compareAtPrice: null,
    imageUrl: "https://images.unsplash.com/photo-1608181831718-c9ffa1551d11?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1608181831718-c9ffa1551d11?w=600&q=80",
    ],
    category: "Home & Kitchen",
    tags: ["candle", "aromatherapy", "soy"],
    inventory: 200,
    rating: "4.8",
    reviewCount: 167,
    featured: false,
  },
  {
    name: "Portable Bluetooth Speaker",
    description: "360-degree sound in a rugged, waterproof design. Features 20-hour battery life, built-in microphone for calls, and seamless Bluetooth 5.0 connectivity.",
    price: "79.99",
    compareAtPrice: "99.99",
    imageUrl: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80",
    ],
    category: "Electronics",
    tags: ["speaker", "bluetooth", "portable"],
    inventory: 54,
    rating: "4.5",
    reviewCount: 289,
    featured: false,
  },
  {
    name: "Yoga Mat Premium",
    description: "Non-slip, eco-friendly yoga mat made from natural rubber. 6mm thickness provides excellent cushioning and stability. Includes carrying strap.",
    price: "89.99",
    compareAtPrice: "109.99",
    imageUrl: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&q=80",
    ],
    category: "Sports",
    tags: ["yoga", "fitness", "wellness"],
    inventory: 38,
    rating: "4.9",
    reviewCount: 342,
    featured: true,
  },
  {
    name: "Sunglasses Classic",
    description: "UV400 polarized lenses in a timeless aviator frame. Lightweight stainless steel construction with adjustable nose pads for a perfect fit.",
    price: "119.00",
    compareAtPrice: "149.00",
    imageUrl: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80",
    ],
    category: "Accessories",
    tags: ["sunglasses", "fashion", "UV protection"],
    inventory: 67,
    rating: "4.6",
    reviewCount: 145,
    featured: false,
  },
  {
    name: "Backpack Urban Pro",
    description: "Thoughtfully designed 30L backpack for the modern commuter. Features padded laptop sleeve (fits up to 16\"), USB charging port, and ergonomic shoulder straps.",
    price: "99.99",
    compareAtPrice: "129.99",
    imageUrl: "https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=600&q=80",
    ],
    category: "Bags",
    tags: ["backpack", "laptop", "travel"],
    inventory: 41,
    rating: "4.7",
    reviewCount: 234,
    featured: true,
  },
  {
    name: "Plant-Based Protein Powder",
    description: "Clean, plant-based protein blend with 25g protein per serving. No artificial sweeteners, gluten-free, and rich in essential amino acids. Available in chocolate and vanilla.",
    price: "49.99",
    compareAtPrice: "64.99",
    imageUrl: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=600&q=80",
    ],
    category: "Sports",
    tags: ["protein", "nutrition", "vegan"],
    inventory: 156,
    rating: "4.4",
    reviewCount: 178,
    featured: false,
  },
];

async function seed() {
  console.log("Seeding products...");
  const existing = await db.select().from(productsTable);
  if (existing.length > 0) {
    console.log("Products already seeded, skipping.");
    process.exit(0);
  }
  await db.insert(productsTable).values(products as any);
  console.log(`Seeded ${products.length} products successfully.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
