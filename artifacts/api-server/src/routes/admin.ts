import { Router, type IRouter } from "express";
import { eq, desc, count, sql } from "drizzle-orm";
import { db, ordersTable } from "@workspace/db";
import {
  AdminListOrdersQueryParams,
  UpdateOrderStatusParams,
  UpdateOrderStatusBody,
} from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

// GET /admin/orders — list all orders with optional status filter
router.get("/admin/orders", requireAdmin, async (req, res): Promise<void> => {
  const parsed = AdminListOrdersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let query = db.select().from(ordersTable).$dynamic();

  if (parsed.data.status) {
    query = query.where(eq(ordersTable.status, parsed.data.status));
  }

  const orders = await query.orderBy(desc(ordersTable.createdAt));
  res.json(orders);
});

// GET /admin/stats — dashboard stats
router.get("/admin/stats", requireAdmin, async (req, res): Promise<void> => {
  const [totals] = await db
    .select({
      total: count(),
      pending: sql<number>`count(*) filter (where status = 'pending')`,
      inProgress: sql<number>`count(*) filter (where status = 'in_progress')`,
      completed: sql<number>`count(*) filter (where status = 'completed')`,
    })
    .from(ordersTable);

  const recentOrders = await db
    .select()
    .from(ordersTable)
    .orderBy(desc(ordersTable.createdAt))
    .limit(5);

  res.json({
    total: Number(totals.total),
    pending: Number(totals.pending),
    inProgress: Number(totals.inProgress),
    completed: Number(totals.completed),
    recentOrders,
  });
});

// PATCH /admin/orders/:id/status — update status only
router.patch(
  "/admin/orders/:id/status",
  requireAdmin,
  async (req, res): Promise<void> => {
    const params = UpdateOrderStatusParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const parsed = UpdateOrderStatusBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const updateData: Record<string, unknown> = { status: parsed.data.status };
    if (parsed.data.adminNotes != null) {
      updateData.adminNotes = parsed.data.adminNotes;
    }

    const [order] = await db
      .update(ordersTable)
      .set(updateData)
      .where(eq(ordersTable.id, params.data.id))
      .returning();

    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    res.json(order);
  },
);

export default router;
