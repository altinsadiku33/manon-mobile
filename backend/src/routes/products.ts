import { Router } from "express";
import { z } from "zod";
import type { Product, ProductImage } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { requireAdmin } from "../middleware/requireAdmin";
import { HttpError } from "../middleware/errorHandler";

const router = Router();

const slugify = (input: string): string =>
  input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

const conditionEnum = z.enum(["NEW", "REFURBISHED", "USED"]);

// Only allow internal upload paths or https URLs from a small allowlist
// (e.g. Unsplash for seed data). Prevents storing arbitrary or malicious
// URLs in the product catalog.
const ALLOWED_IMAGE_HOSTS = new Set(["images.unsplash.com"]);
const imageUrlSchema = z
  .string()
  .min(1)
  .max(500)
  .refine((value) => {
    if (value.startsWith("/uploads/")) {
      return !value.includes("..") && !value.includes("\\");
    }
    try {
      const url = new URL(value);
      return url.protocol === "https:" && ALLOWED_IMAGE_HOSTS.has(url.hostname);
    } catch {
      return false;
    }
  }, "Image URL must be an internal /uploads path or an allowlisted https host");

const productCreateSchema = z.object({
  name: z.string().min(1).max(140),
  brand: z.string().min(1).max(60),
  category: z.string().min(1).max(60),
  condition: conditionEnum.default("NEW"),
  priceCents: z.number().int().nonnegative().max(100_000_000),
  description: z.string().min(1).max(4000),
  storage: z.string().max(40).optional().nullable(),
  ram: z.string().max(40).optional().nullable(),
  color: z.string().max(40).optional().nullable(),
  screenSize: z.string().max(40).optional().nullable(),
  battery: z.string().max(40).optional().nullable(),
  stock: z.number().int().nonnegative().max(1_000_000).default(0),
  featured: z.boolean().default(false),
  images: z.array(imageUrlSchema).max(12).default([]),
});

const productUpdateSchema = productCreateSchema.partial();

const listQuerySchema = z.object({
  brand: z.string().optional(),
  category: z.string().optional(),
  condition: conditionEnum.optional(),
  featured: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
  q: z.string().optional(),
  take: z.coerce.number().int().positive().max(100).optional(),
});

type ProductWithImages = Product & { images: ProductImage[] };

const serializeProduct = (p: ProductWithImages) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  brand: p.brand,
  category: p.category,
  condition: p.condition,
  priceCents: p.priceCents,
  description: p.description,
  storage: p.storage,
  ram: p.ram,
  color: p.color,
  screenSize: p.screenSize,
  battery: p.battery,
  stock: p.stock,
  featured: p.featured,
  images: p.images
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((img) => ({ id: img.id, url: img.url, position: img.position })),
  createdAt: p.createdAt,
  updatedAt: p.updatedAt,
});

// Public list
router.get("/", async (req, res, next) => {
  try {
    const filters = listQuerySchema.parse(req.query);
    const where: Record<string, unknown> = {};
    if (filters.brand) where.brand = filters.brand;
    if (filters.category) where.category = filters.category;
    if (filters.condition) where.condition = filters.condition;
    if (filters.featured !== undefined) where.featured = filters.featured;
    if (filters.q) {
      where.OR = [
        { name: { contains: filters.q, mode: "insensitive" } },
        { brand: { contains: filters.q, mode: "insensitive" } },
        { description: { contains: filters.q, mode: "insensitive" } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: { images: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: filters.take,
    });

    res.json(products.map(serializeProduct));
  } catch (err) {
    next(err);
  }
});

// Public detail by slug
router.get("/:slug", async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: { images: true },
    });
    if (!product) throw new HttpError(404, "Product not found");
    res.json(serializeProduct(product));
  } catch (err) {
    next(err);
  }
});

// Admin: get by id
router.get("/id/:id", requireAdmin, async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { images: true },
    });
    if (!product) throw new HttpError(404, "Product not found");
    res.json(serializeProduct(product));
  } catch (err) {
    next(err);
  }
});

// Admin: create
router.post("/", requireAdmin, async (req, res, next) => {
  try {
    const data = productCreateSchema.parse(req.body);

    // Ensure unique slug
    const baseSlug = slugify(data.name) || "product";
    let slug = baseSlug;
    let suffix = 1;
    while (await prisma.product.findUnique({ where: { slug } })) {
      suffix += 1;
      slug = `${baseSlug}-${suffix}`;
    }

    const product = await prisma.product.create({
      data: {
        slug,
        name: data.name,
        brand: data.brand,
        category: data.category,
        condition: data.condition,
        priceCents: data.priceCents,
        description: data.description,
        storage: data.storage ?? null,
        ram: data.ram ?? null,
        color: data.color ?? null,
        screenSize: data.screenSize ?? null,
        battery: data.battery ?? null,
        stock: data.stock,
        featured: data.featured,
        images: {
          create: data.images.map((url, i) => ({ url, position: i })),
        },
      },
      include: { images: true },
    });
    res.status(201).json(serializeProduct(product));
  } catch (err) {
    next(err);
  }
});

// Admin: update
router.patch("/:id", requireAdmin, async (req, res, next) => {
  try {
    const data = productUpdateSchema.parse(req.body);

    const existing = await prisma.product.findUnique({
      where: { id: req.params.id },
    });
    if (!existing) throw new HttpError(404, "Product not found");

    let nextSlug = existing.slug;
    if (data.name && data.name !== existing.name) {
      const baseSlug = slugify(data.name) || "product";
      nextSlug = baseSlug;
      let suffix = 1;
      while (
        await prisma.product.findFirst({
          where: { slug: nextSlug, NOT: { id: existing.id } },
        })
      ) {
        suffix += 1;
        nextSlug = `${baseSlug}-${suffix}`;
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (data.images) {
        await tx.productImage.deleteMany({ where: { productId: existing.id } });
        await tx.productImage.createMany({
          data: data.images.map((url, i) => ({
            productId: existing.id,
            url,
            position: i,
          })),
        });
      }

      return tx.product.update({
        where: { id: existing.id },
        data: {
          slug: nextSlug,
          name: data.name ?? undefined,
          brand: data.brand ?? undefined,
          category: data.category ?? undefined,
          condition: data.condition ?? undefined,
          priceCents: data.priceCents ?? undefined,
          description: data.description ?? undefined,
          storage: data.storage ?? undefined,
          ram: data.ram ?? undefined,
          color: data.color ?? undefined,
          screenSize: data.screenSize ?? undefined,
          battery: data.battery ?? undefined,
          stock: data.stock ?? undefined,
          featured: data.featured ?? undefined,
        },
        include: { images: true },
      });
    });

    res.json(serializeProduct(updated));
  } catch (err) {
    next(err);
  }
});

// Admin: delete
router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    await prisma.product.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
