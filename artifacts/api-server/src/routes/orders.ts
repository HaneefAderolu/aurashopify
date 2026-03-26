import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { ordersTable, cartItemsTable, productsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

function formatOrder(order: typeof ordersTable.$inferSelect) {
  return {
    id: order.id,
    sessionId: order.sessionId,
    status: order.status,
    subtotal: parseFloat(order.subtotal as string),
    shipping: parseFloat(order.shipping as string),
    tax: parseFloat(order.tax as string),
    total: parseFloat(order.total as string),
    customerEmail: order.customerEmail,
    customerName: order.customerName,
    shippingAddress: order.shippingAddress,
    items: order.items,
    createdAt: order.createdAt.toISOString(),
  };
}

router.get("/orders", async (_req, res) => {
  const orders = await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
  res.json(orders.map(formatOrder));
});

router.get("/orders/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(formatOrder(order));
});

router.post("/orders", async (req, res) => {
  const { sessionId, customerEmail, customerName, shippingAddress } = req.body as {
    sessionId: string;
    customerEmail: string;
    customerName: string;
    shippingAddress: string;
  };

  const cartItems = await db
    .select({
      id: cartItemsTable.id,
      productId: cartItemsTable.productId,
      quantity: cartItemsTable.quantity,
      product: {
        id: productsTable.id,
        name: productsTable.name,
        price: productsTable.price,
        imageUrl: productsTable.imageUrl,
      },
    })
    .from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.sessionId, sessionId));

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const orderItems = cartItems.map((item) => ({
    id: item.id,
    productId: item.product.id,
    productName: item.product.name,
    price: parseFloat(item.product.price as string),
    quantity: item.quantity,
    imageUrl: item.product.imageUrl,
  }));

  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal > 50 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const [order] = await db
    .insert(ordersTable)
    .values({
      sessionId,
      status: "pending",
      subtotal: subtotal.toFixed(2),
      shipping: shipping.toFixed(2),
      tax: tax.toFixed(2),
      total: total.toFixed(2),
      customerEmail,
      customerName,
      shippingAddress,
      items: orderItems,
    })
    .returning();

  await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));

  res.status(201).json(formatOrder(order));
});

export default router;
