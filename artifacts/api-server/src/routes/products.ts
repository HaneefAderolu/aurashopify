import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { productsTable, insertProductSchema } from "@workspace/db/schema";
import { eq, ilike, gte, lte, and, desc, asc, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/products", async (req, res) => {
  const { category, search, sort, minPrice, maxPrice } = req.query as Record<string, string>;

  const conditions = [];

  if (category) {
    conditions.push(eq(productsTable.category, category));
  }
  if (search) {
    conditions.push(ilike(productsTable.name, `%${search}%`));
  }
  if (minPrice) {
    conditions.push(gte(productsTable.price, minPrice));
  }
  if (maxPrice) {
    conditions.push(lte(productsTable.price, maxPrice));
  }

  let orderBy;
  switch (sort) {
    case "price_asc":
      orderBy = asc(productsTable.price);
      break;
    case "price_desc":
      orderBy = desc(productsTable.price);
      break;
    case "popular":
      orderBy = desc(productsTable.reviewCount);
      break;
    default:
      orderBy = desc(productsTable.createdAt);
  }

  const products = await db
    .select()
    .from(productsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(orderBy);

  res.json(products.map(formatProduct));
});

router.post("/products", async (req, res) => {
  const data = insertProductSchema.parse(req.body);
  const [product] = await db.insert(productsTable).values(data).returning();
  res.status(201).json(formatProduct(product));
});

router.get("/products/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(formatProduct(product));
});

router.put("/products/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const data = insertProductSchema.parse(req.body);
  const [product] = await db.update(productsTable).set(data).where(eq(productsTable.id, id)).returning();
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(formatProduct(product));
});

router.delete("/products/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(productsTable).where(eq(productsTable.id, id));
  res.status(204).send();
});

router.get("/categories", async (_req, res) => {
  const results = await db
    .select({
      category: productsTable.category,
      count: sql<number>`count(*)::int`,
    })
    .from(productsTable)
    .groupBy(productsTable.category)
    .orderBy(productsTable.category);

  let id = 1;
  const categories = results.map((r) => ({
    id: id++,
    name: r.category,
    slug: r.category.toLowerCase().replace(/\s+/g, "-"),
    productCount: r.count,
  }));

  res.json(categories);
});

function formatProduct(p: typeof productsTable.$inferSelect) {
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    price: parseFloat(p.price as string),
    compareAtPrice: p.compareAtPrice ? parseFloat(p.compareAtPrice as string) : null,
    imageUrl: p.imageUrl,
    images: (p.images as string[]) || [],
    category: p.category,
    tags: (p.tags as string[]) || [],
    inventory: p.inventory,
    rating: parseFloat(p.rating as string),
    reviewCount: p.reviewCount,
    featured: p.featured,
    createdAt: p.createdAt.toISOString(),
  };
}

export default router;
