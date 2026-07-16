import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, ordersTable } from "@workspace/db";
import {
  CreateOrderBody,
  TrackOrderQueryParams,
  GetOrderParams,
  UpdateOrderParams,
  UpdateOrderBody,
  DeleteOrderParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";
import { getAuth } from "@clerk/express";

const router: IRouter = Router();

// Generate next order ID
async function generateOrderId(): Promise<string> {
  const lastOrder = await db
    .select({ orderId: ordersTable.orderId })
    .from(ordersTable)
    .orderBy(desc(ordersTable.createdAt))
    .limit(1);

  if (lastOrder.length === 0) return "MRC-001";

  const last = lastOrder[0].orderId;
  const num = parseInt(last.replace("MRC-", ""), 10);
  return `MRC-${String(num + 1).padStart(3, "0")}`;
}

// GET /orders — list orders for authenticated client
router.get("/orders", requireAuth, async (req, res): Promise<void> => {
  const orders = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.clerkUserId, req.userId!))
    .orderBy(desc(ordersTable.createdAt));
  res.json(orders);
});

// POST /orders — create a new order
router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const auth = getAuth(req);
  const clerkUserId = auth?.userId ?? null;

  const orderId = await generateOrderId();

  const [order] = await db
    .insert(ordersTable)
    .values({
      ...parsed.data,
      orderId,
      clerkUserId,
    })
    .returning();

  res.status(201).json(order);
});

// GET /orders/track — guest order tracking by orderId string
router.get("/orders/track", async (req, res): Promise<void> => {
  const parsed = TrackOrderQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.orderId, parsed.data.orderId));

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(order);
});

// GET /orders/:id — get single order by numeric id
router.get("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, params.data.id));

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(order);
});

// PATCH /orders/:id — update order (admin only, handled in admin routes)
router.patch("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [order] = await db
    .update(ordersTable)
    .set(parsed.data)
    .where(eq(ordersTable.id, params.data.id))
    .returning();

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(order);
});

// DELETE /orders/:id
router.delete("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db
    .delete(ordersTable)
    .where(eq(ordersTable.id, params.data.id))
    .returning();

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
