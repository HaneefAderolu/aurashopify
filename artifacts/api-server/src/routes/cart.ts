import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { cartItemsTable, productsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

async function getCartWithItems(sessionId: string) {
  const items = await db
    .select({
      id: cartItemsTable.id,
      sessionId: cartItemsTable.sessionId,
      productId: cartItemsTable.productId,
      quantity: cartItemsTable.quantity,
      product: {
        id: productsTable.id,
        name: productsTable.name,
        description: productsTable.description,
        price: productsTable.price,
        compareAtPrice: productsTable.compareAtPrice,
        imageUrl: productsTable.imageUrl,
        images: productsTable.images,
        category: productsTable.category,
        tags: productsTable.tags,
        inventory: productsTable.inventory,
        rating: productsTable.rating,
        reviewCount: productsTable.reviewCount,
        featured: productsTable.featured,
        createdAt: productsTable.createdAt,
      },
    })
    .from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.sessionId, sessionId));

  const formattedItems = items.map((item) => ({
    id: item.id,
    sessionId: item.sessionId,
    productId: item.productId,
    quantity: item.quantity,
    product: {
      id: item.product.id,
      name: item.product.name,
      description: item.product.description,
      price: parseFloat(item.product.price as string),
      compareAtPrice: item.product.compareAtPrice ? parseFloat(item.product.compareAtPrice as string) : null,
      imageUrl: item.product.imageUrl,
      images: (item.product.images as string[]) || [],
      category: item.product.category,
      tags: (item.product.tags as string[]) || [],
      inventory: item.product.inventory,
      rating: parseFloat(item.product.rating as string),
      reviewCount: item.product.reviewCount,
      featured: item.product.featured,
      createdAt: item.product.createdAt.toISOString(),
    },
  }));

  const subtotal = formattedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const itemCount = formattedItems.reduce((sum, item) => sum + item.quantity, 0);

  return { items: formattedItems, subtotal, itemCount };
}

router.get("/cart", async (req, res) => {
  const sessionId = req.query.sessionId as string;
  if (!sessionId) {
    res.status(400).json({ error: "sessionId is required" });
    return;
  }
  const cart = await getCartWithItems(sessionId);
  res.json(cart);
});

router.post("/cart", async (req, res) => {
  const { sessionId, productId, quantity } = req.body as {
    sessionId: string;
    productId: number;
    quantity: number;
  };

  const existing = await db
    .select()
    .from(cartItemsTable)
    .where(and(eq(cartItemsTable.sessionId, sessionId), eq(cartItemsTable.productId, productId)));

  if (existing.length > 0) {
    await db
      .update(cartItemsTable)
      .set({ quantity: existing[0].quantity + quantity })
      .where(eq(cartItemsTable.id, existing[0].id));
  } else {
    await db.insert(cartItemsTable).values({ sessionId, productId, quantity });
  }

  const cart = await getCartWithItems(sessionId);
  res.json(cart);
});

router.put("/cart/:itemId", async (req, res) => {
  const itemId = parseInt(req.params.itemId);
  const { quantity } = req.body as { quantity: number };

  const [item] = await db.select().from(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  if (!item) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  if (quantity <= 0) {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  } else {
    await db.update(cartItemsTable).set({ quantity }).where(eq(cartItemsTable.id, itemId));
  }

  const cart = await getCartWithItems(item.sessionId);
  res.json(cart);
});

router.delete("/cart/:itemId", async (req, res) => {
  const itemId = parseInt(req.params.itemId);

  const [item] = await db.select().from(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  if (!item) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  const cart = await getCartWithItems(item.sessionId);
  res.json(cart);
});

export default router;
