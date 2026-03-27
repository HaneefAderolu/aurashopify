import { db, productsTable } from "@workspace/db";

const products = [
  // --- SHIRTS ---
  {
    name: "Classic White Oxford Shirt",
    description: "A timeless white Oxford shirt crafted from 100% premium cotton. Features a button-down collar, slim fit cut, and double-stitched seams for lasting durability. Perfect for both office and casual wear.",
    price: "59.99",
    compareAtPrice: "79.99",
    imageUrl: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600&q=80",
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80",
    ],
    category: "Shirts",
    tags: ["oxford", "white", "slim-fit", "cotton"],
    inventory: 85,
    rating: "4.8",
    reviewCount: 312,
    featured: true,
  },
  {
    name: "Navy Linen Shirt",
    description: "Light and breathable navy linen shirt ideal for warm weather. Relaxed fit with a chest pocket and mother-of-pearl buttons. Goes effortlessly from beach to brunch.",
    price: "64.99",
    compareAtPrice: "89.99",
    imageUrl: "https://images.unsplash.com/photo-1602810316498-ab67cf68c8e1?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1602810316498-ab67cf68c8e1?w=600&q=80",
    ],
    category: "Shirts",
    tags: ["linen", "navy", "summer", "relaxed-fit"],
    inventory: 62,
    rating: "4.6",
    reviewCount: 189,
    featured: false,
  },
  {
    name: "Flannel Check Shirt",
    description: "Cosy brushed flannel shirt in a classic tartan check. Warm, soft, and incredibly versatile. Features a relaxed fit with a two-button cuff. Great for layering in colder months.",
    price: "54.99",
    compareAtPrice: null,
    imageUrl: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&q=80",
    ],
    category: "Shirts",
    tags: ["flannel", "check", "tartan", "winter"],
    inventory: 48,
    rating: "4.7",
    reviewCount: 224,
    featured: false,
  },
  {
    name: "Black Polo Shirt",
    description: "A refined black polo shirt in smooth piqué cotton. Features a ribbed collar, two-button placket, and a tailored fit that looks sharp with chinos or jeans. A true wardrobe staple.",
    price: "49.99",
    compareAtPrice: "64.99",
    imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80",
    ],
    category: "Shirts",
    tags: ["polo", "black", "pique-cotton", "tailored"],
    inventory: 110,
    rating: "4.9",
    reviewCount: 417,
    featured: true,
  },

  // --- TROUSERS ---
  {
    name: "Slim Chino Trousers — Khaki",
    description: "Slim-fit chino trousers cut from stretch-cotton canvas. Featuring a mid-rise waistband, zip fly, and two front slant pockets. Versatile enough for work or weekend outings.",
    price: "79.99",
    compareAtPrice: "99.99",
    imageUrl: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80",
    ],
    category: "Trousers",
    tags: ["chino", "khaki", "slim-fit", "stretch"],
    inventory: 73,
    rating: "4.7",
    reviewCount: 385,
    featured: true,
  },
  {
    name: "Tailored Black Suit Trousers",
    description: "Sharp tailored trousers in a lightweight wool-blend fabric. Classic straight leg, side adjusters, and a flat-front cut. Pairs perfectly with a matching blazer or a smart shirt.",
    price: "109.99",
    compareAtPrice: "139.99",
    imageUrl: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=80",
    ],
    category: "Trousers",
    tags: ["suit", "black", "tailored", "wool-blend"],
    inventory: 34,
    rating: "4.8",
    reviewCount: 261,
    featured: true,
  },
  {
    name: "Cargo Jogger Trousers",
    description: "Relaxed cargo-style jogger trousers in heavyweight cotton. Multiple utility pockets, elasticated cuffs, and a drawstring waist make these the perfect off-duty trouser.",
    price: "69.99",
    compareAtPrice: null,
    imageUrl: "https://images.unsplash.com/photo-1560243563-062bfc001d68?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1560243563-062bfc001d68?w=600&q=80",
    ],
    category: "Trousers",
    tags: ["cargo", "jogger", "relaxed", "casual"],
    inventory: 91,
    rating: "4.5",
    reviewCount: 178,
    featured: false,
  },
  {
    name: "Linen Wide-Leg Trousers",
    description: "Breathable wide-leg trousers in natural linen. Featuring a high-rise elasticated waist and a fluid, relaxed silhouette. Perfect for hot days and resort dressing.",
    price: "84.99",
    compareAtPrice: "109.99",
    imageUrl: "https://images.unsplash.com/photo-1548690312-e3b507d8c110?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1548690312-e3b507d8c110?w=600&q=80",
    ],
    category: "Trousers",
    tags: ["linen", "wide-leg", "high-rise", "summer"],
    inventory: 55,
    rating: "4.6",
    reviewCount: 142,
    featured: false,
  },

  // --- SHOES ---
  {
    name: "White Leather Sneakers",
    description: "Clean, minimal white leather sneakers with a cushioned sole and tonal laces. Handcrafted from full-grain leather with a rubber cupsole. The ultimate versatile everyday shoe.",
    price: "129.99",
    compareAtPrice: "159.99",
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&q=80",
    ],
    category: "Shoes",
    tags: ["sneakers", "white", "leather", "minimal"],
    inventory: 96,
    rating: "4.9",
    reviewCount: 521,
    featured: true,
  },
  {
    name: "Chelsea Boots — Tan Suede",
    description: "Crafted from premium tan suede, these sleek Chelsea boots feature elasticated side panels, a pull tab, and a stacked leather heel. Pairs perfectly with jeans or tailored trousers.",
    price: "179.99",
    compareAtPrice: "219.99",
    imageUrl: "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=600&q=80",
    ],
    category: "Shoes",
    tags: ["boots", "chelsea", "suede", "tan"],
    inventory: 41,
    rating: "4.8",
    reviewCount: 298,
    featured: true,
  },
  {
    name: "Running Trainers — Black",
    description: "High-performance running trainers with responsive foam midsole and engineered mesh upper. Reflective details for low-light visibility. Designed for everyday training and long runs.",
    price: "119.99",
    compareAtPrice: "149.99",
    imageUrl: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&q=80",
    ],
    category: "Shoes",
    tags: ["trainers", "running", "black", "performance"],
    inventory: 78,
    rating: "4.7",
    reviewCount: 463,
    featured: false,
  },
  {
    name: "Classic Oxford Dress Shoes",
    description: "Timeless full-brogue Oxford shoes in dark brown leather. Goodyear-welted construction for superior durability and resolability. A true investment piece for the well-dressed wardrobe.",
    price: "229.99",
    compareAtPrice: "279.99",
    imageUrl: "https://images.unsplash.com/photo-1614252234498-13b39f9a1b5b?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1614252234498-13b39f9a1b5b?w=600&q=80",
    ],
    category: "Shoes",
    tags: ["oxford", "brogue", "dress-shoes", "leather"],
    inventory: 27,
    rating: "4.9",
    reviewCount: 187,
    featured: false,
  },
];

async function seed() {
  console.log("Seeding fashion products...");
  await db.delete(productsTable);
  await db.insert(productsTable).values(products as any);
  console.log(`Seeded ${products.length} products successfully.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
