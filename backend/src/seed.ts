import { PrismaClient, Condition } from "@prisma/client";

const prisma = new PrismaClient();

const products = [
  {
    slug: "iphone-15-pro",
    name: "iPhone 15 Pro",
    brand: "Apple",
    category: "iPhone",
    condition: Condition.NEW,
    priceCents: 129900,
    description:
      "Titanium. So strong. So light. So Pro. The first iPhone with an aerospace-grade titanium design, a customizable Action button, and the powerful A17 Pro chip.",
    storage: "256GB",
    ram: "8GB",
    color: "Natural Titanium",
    screenSize: "6.1\"",
    battery: "3274 mAh",
    stock: 12,
    featured: true,
    images: ["https://images.unsplash.com/photo-1696446702183-be70cc5cb4d8?w=1200"],
  },
  {
    slug: "iphone-14",
    name: "iPhone 14",
    brand: "Apple",
    category: "iPhone",
    condition: Condition.NEW,
    priceCents: 89900,
    description:
      "An iPhone that's a joy to use. With a gorgeous 6.1\" Super Retina XDR display, advanced camera system, and all-day battery life.",
    storage: "128GB",
    ram: "6GB",
    color: "Midnight",
    screenSize: "6.1\"",
    battery: "3279 mAh",
    stock: 20,
    featured: true,
    images: ["https://images.unsplash.com/photo-1663761879666-bc1d10db3ba9?w=1200"],
  },
  {
    slug: "samsung-galaxy-s24-ultra",
    name: "Samsung Galaxy S24 Ultra",
    brand: "Samsung",
    category: "Samsung",
    condition: Condition.NEW,
    priceCents: 139900,
    description:
      "The ultimate Galaxy experience. Built with a titanium frame, a 200MP camera, and Galaxy AI to transform the way you work, play, and create.",
    storage: "512GB",
    ram: "12GB",
    color: "Titanium Gray",
    screenSize: "6.8\"",
    battery: "5000 mAh",
    stock: 8,
    featured: true,
    images: ["https://images.unsplash.com/photo-1610945264803-c22b62d2a7b3?w=1200"],
  },
  {
    slug: "samsung-galaxy-a55",
    name: "Samsung Galaxy A55",
    brand: "Samsung",
    category: "Samsung",
    condition: Condition.NEW,
    priceCents: 49900,
    description:
      "Premium design meets everyday reliability. The Galaxy A55 packs a vibrant Super AMOLED display, triple camera system, and long-lasting battery.",
    storage: "256GB",
    ram: "8GB",
    color: "Awesome Navy",
    screenSize: "6.6\"",
    battery: "5000 mAh",
    stock: 15,
    featured: false,
    images: ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1200"],
  },
  {
    slug: "google-pixel-8-pro",
    name: "Google Pixel 8 Pro",
    brand: "Google",
    category: "Google",
    condition: Condition.NEW,
    priceCents: 109900,
    description:
      "The best of Google. Pixel 8 Pro has a pro-level camera, powered by Google AI, and the custom Tensor G3 chip for the most helpful Pixel yet.",
    storage: "256GB",
    ram: "12GB",
    color: "Obsidian",
    screenSize: "6.7\"",
    battery: "5050 mAh",
    stock: 6,
    featured: true,
    images: ["https://images.unsplash.com/photo-1697284959652-3b5ab4b42e08?w=1200"],
  },
  {
    slug: "xiaomi-14",
    name: "Xiaomi 14",
    brand: "Xiaomi",
    category: "Xiaomi",
    condition: Condition.NEW,
    priceCents: 79900,
    description:
      "Leica optics meet Snapdragon 8 Gen 3 power. A compact flagship that doesn't compromise on camera, speed, or design.",
    storage: "512GB",
    ram: "12GB",
    color: "Jade Green",
    screenSize: "6.36\"",
    battery: "4610 mAh",
    stock: 10,
    featured: false,
    images: ["https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=1200"],
  },
  {
    slug: "iphone-13-refurbished",
    name: "iPhone 13",
    brand: "Apple",
    category: "iPhone",
    condition: Condition.REFURBISHED,
    priceCents: 59900,
    description:
      "Certified refurbished. A beautiful 6.1\" Super Retina XDR display, advanced dual-camera system, and the A15 Bionic chip. Tested and ready.",
    storage: "128GB",
    ram: "4GB",
    color: "Starlight",
    screenSize: "6.1\"",
    battery: "3240 mAh",
    stock: 5,
    featured: false,
    images: ["https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=1200"],
  },
  {
    slug: "samsung-galaxy-s22-used",
    name: "Samsung Galaxy S22",
    brand: "Samsung",
    category: "Samsung",
    condition: Condition.USED,
    priceCents: 42900,
    description:
      "Gently used and inspected. Dynamic AMOLED 2X display, pro-grade camera, and a sleek aluminum frame. Great value for the quality.",
    storage: "256GB",
    ram: "8GB",
    color: "Phantom Black",
    screenSize: "6.1\"",
    battery: "3700 mAh",
    stock: 3,
    featured: false,
    images: ["https://images.unsplash.com/photo-1644501635455-629e99a2f3c4?w=1200"],
  },
];

async function main() {
  console.log("Seeding database...");

  // Clear existing
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();

  for (const p of products) {
    const { images, ...rest } = p;
    await prisma.product.create({
      data: {
        ...rest,
        images: {
          create: images.map((url, i) => ({ url, position: i })),
        },
      },
    });
    console.log(`  + ${p.name}`);
  }

  console.log(`Seeded ${products.length} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
