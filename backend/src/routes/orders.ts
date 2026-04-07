import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAdmin } from "../middleware/requireAdmin";
import { HttpError } from "../middleware/errorHandler";

const router = Router();

const orderCreateSchema = z.object({
  customerName: z.string().min(1).max(120),
  customerPhone: z.string().min(4).max(40),
  address: z.string().min(1).max(400),
  city: z.string().min(1).max(120),
  notes: z.string().max(1000).optional().nullable(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
});

const statusUpdateSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "FULFILLED", "CANCELLED"]),
});

// Public: create a COD order
router.post("/", async (req, res, next) => {
  try {
    const data = orderCreateSchema.parse(req.body);

    const order = await prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: data.items.map((i) => i.productId) } },
      });
      const productById = new Map(products.map((p) => [p.id, p]));

      let total = 0;
      const itemsData = data.items.map((item) => {
        const product = productById.get(item.productId);
        if (!product) throw new HttpError(400, `Unknown product: ${item.productId}`);
        if (product.stock < item.quantity) {
          throw new HttpError(
            400,
            `Not enough stock for ${product.name} (only ${product.stock} left)`
          );
        }
        total += product.priceCents * item.quantity;
        return {
          productId: product.id,
          quantity: item.quantity,
          priceAtPurchase: product.priceCents,
          nameSnapshot: product.name,
        };
      });

      // Decrement stock
      for (const item of data.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return tx.order.create({
        data: {
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          address: data.address,
          city: data.city,
          notes: data.notes ?? null,
          totalCents: total,
          items: { create: itemsData },
        },
        include: { items: true },
      });
    });

    res.status(201).json({
      id: order.id,
      totalCents: order.totalCents,
      createdAt: order.createdAt,
    });
  } catch (err) {
    next(err);
  }
});

// Admin: list orders
router.get("/", requireAdmin, async (_req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true },
    });
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

// Admin: update status
router.patch("/:id", requireAdmin, async (req, res, next) => {
  try {
    const { status } = statusUpdateSchema.parse(req.body);
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
      include: { items: true },
    });
    res.json(order);
  } catch (err) {
    next(err);
  }
});

// Admin: dashboard stats
router.get("/stats/summary", requireAdmin, async (_req, res, next) => {
  try {
    const [totalProducts, lowStock, pending, monthRevenue] = await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { stock: { lte: 3 } } }),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.aggregate({
        _sum: { totalCents: true },
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
          status: { not: "CANCELLED" },
        },
      }),
    ]);

    res.json({
      totalProducts,
      lowStock,
      pendingOrders: pending,
      monthRevenueCents: monthRevenue._sum.totalCents ?? 0,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
