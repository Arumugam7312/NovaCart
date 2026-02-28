import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // 1. Clean up existing data
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.review.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.variant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.walletTransaction.deleteMany();
  await prisma.user.deleteMany();

  // 2. Create Users
  const hashedPassword = await bcrypt.hash("password123", 10);
  const adminPassword = await bcrypt.hash("admin123", 10);
  const devPassword = await bcrypt.hash("dev123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Super Admin",
      email: "admin@novacart.com",
      password: adminPassword,
      role: "ADMIN",
      walletBalance: 1000,
      cart: { create: {} },
    },
  });

  const dev = await prisma.user.create({
    data: {
      name: "Alice Developer",
      email: "alice@novacart.com",
      password: devPassword,
      role: "DEVELOPER",
      walletBalance: 500,
      cart: { create: {} },
    },
  });

  const regularUser = await prisma.user.create({
    data: {
      name: "John Doe",
      email: "user@novacart.com",
      password: userPassword,
      role: "USER",
      walletBalance: 200,
      cart: { create: {} },
    },
  });

  const dev2 = await prisma.user.create({
    data: {
      name: "Bob Developer",
      email: "bob@novacart.com",
      password: devPassword,
      role: "DEVELOPER",
      walletBalance: 500,
      cart: { create: {} },
    },
  });

  const regularUser2 = await prisma.user.create({
    data: {
      name: "Jane Smith",
      email: "jane@novacart.com",
      password: userPassword,
      role: "USER",
      walletBalance: 300,
      cart: { create: {} },
    },
  });

  console.log("Users created.");

  // 3. Create Categories
  const categories = await Promise.all([
    prisma.category.create({ data: { name: "Electronics" } }),
    prisma.category.create({ data: { name: "Fashion" } }),
    prisma.category.create({ data: { name: "Home & Living" } }),
    prisma.category.create({ data: { name: "Beauty" } }),
    prisma.category.create({ data: { name: "Sports" } }),
  ]);

  console.log("Categories created.");

  // 4. Create Products
  const productsData = [
    {
      name: "Quantum X1 Smartphone",
      description: "Experience the future with the Quantum X1. Featuring a 6.7-inch OLED display, 108MP camera, and lightning-fast processor.",
      price: 899.99,
      stock: 50,
      categoryId: categories[0].id,
      images: JSON.stringify(["https://picsum.photos/seed/phone1/600/600", "https://picsum.photos/seed/phone2/600/600"]),
      variants: {
        create: [
          { type: "Color", value: "Midnight Black", stock: 20 },
          { type: "Color", value: "Stellar Silver", stock: 30 },
          { type: "Storage", value: "128GB", stock: 25 },
          { type: "Storage", value: "256GB", stock: 25 },
        ],
      },
    },
    {
      name: "Nebula Noise-Cancelling Headphones",
      description: "Immerse yourself in sound with Nebula's advanced active noise cancellation and 40-hour battery life.",
      price: 249.99,
      stock: 100,
      categoryId: categories[0].id,
      images: JSON.stringify(["https://picsum.photos/seed/headphones/600/600"]),
      variants: {
        create: [
          { type: "Color", value: "Matte Black", stock: 50 },
          { type: "Color", value: "Cloud White", stock: 50 },
        ],
      },
    },
    {
      name: "Urban Explorer Backpack",
      description: "The ultimate companion for your daily commute or weekend adventures. Water-resistant and ergonomic design.",
      price: 79.99,
      stock: 150,
      categoryId: categories[1].id,
      images: JSON.stringify(["https://picsum.photos/seed/backpack/600/600"]),
    },
    {
      name: "Zenith Smart Watch",
      description: "Track your fitness, monitor your health, and stay connected with the Zenith Smart Watch. 1.4-inch AMOLED display.",
      price: 199.99,
      stock: 75,
      categoryId: categories[0].id,
      images: JSON.stringify(["https://picsum.photos/seed/watch/600/600"]),
    },
    {
      name: "Luxe Silk Bedding Set",
      description: "Sleep in luxury with our 100% mulberry silk bedding set. Hypoallergenic and temperature-regulating.",
      price: 299.99,
      stock: 30,
      categoryId: categories[2].id,
      images: JSON.stringify(["https://picsum.photos/seed/bedding/600/600"]),
    },
    {
      name: "Glow Radiance Serum",
      description: "Achieve a healthy, glowing complexion with our vitamin C infused radiance serum. Suitable for all skin types.",
      price: 45.00,
      stock: 200,
      categoryId: categories[3].id,
      images: JSON.stringify(["https://picsum.photos/seed/serum/600/600"]),
    },
    {
      name: "Apex Performance Running Shoes",
      description: "Engineered for speed and comfort. Features responsive cushioning and a breathable mesh upper.",
      price: 129.99,
      stock: 80,
      categoryId: categories[4].id,
      images: JSON.stringify(["https://picsum.photos/seed/shoes/600/600"]),
    },
    {
      name: "Minimalist Ceramic Vase",
      description: "A beautiful, handcrafted ceramic vase that adds a touch of elegance to any room.",
      price: 35.00,
      stock: 60,
      categoryId: categories[2].id,
      images: JSON.stringify(["https://picsum.photos/seed/vase/600/600"]),
    },
  ];

  const createdProducts = [];
  for (const p of productsData) {
    const product = await prisma.product.create({
      data: p,
    });
    createdProducts.push(product);
  }

  console.log("Products created.");

  // 5. Create Reviews
  await prisma.review.create({
    data: {
      userId: regularUser.id,
      productId: createdProducts[0].id,
      rating: 5,
      comment: "Absolutely love this phone! The camera is incredible.",
    },
  });

  await prisma.review.create({
    data: {
      userId: dev.id,
      productId: createdProducts[1].id,
      rating: 4,
      comment: "Great sound quality, but the ear cups are a bit tight.",
    },
  });

  console.log("Reviews created.");

  // 6. Create Coupons
  await prisma.coupon.create({
    data: {
      code: "WELCOME10",
      discount: 10,
      type: "PERCENTAGE",
      expiryDate: new Date("2026-12-31"),
    },
  });

  await prisma.coupon.create({
    data: {
      code: "SAVE20",
      discount: 20,
      type: "FIXED",
      expiryDate: new Date("2026-12-31"),
    },
  });

  console.log("Coupons created.");

  // 7. Create some Orders
  const order1 = await prisma.order.create({
    data: {
      userId: regularUser.id,
      totalAmount: 899.99,
      discount: 0,
      finalAmount: 899.99,
      paymentMethod: "Credit Card",
      status: "DELIVERED",
      items: {
        create: [
          {
            productId: createdProducts[0].id,
            quantity: 1,
            price: 899.99,
          },
        ],
      },
    },
  });

  const order2 = await prisma.order.create({
    data: {
      userId: regularUser.id,
      totalAmount: 124.99,
      discount: 10,
      finalAmount: 114.99,
      paymentMethod: "Wallet",
      status: "SHIPPED",
      items: {
        create: [
          {
            productId: createdProducts[2].id,
            quantity: 1,
            price: 79.99,
          },
          {
            productId: createdProducts[5].id,
            quantity: 1,
            price: 45.00,
          },
        ],
      },
    },
  });

  console.log("Orders created.");

  // 8. Wallet Transactions
  await prisma.walletTransaction.create({
    data: {
      userId: regularUser.id,
      amount: 200,
      type: "CREDIT",
      description: "Initial deposit",
    },
  });

  await prisma.walletTransaction.create({
    data: {
      userId: regularUser.id,
      amount: 114.99,
      type: "DEBIT",
      description: `Payment for order ${order2.id}`,
    },
  });

  console.log("Wallet transactions created.");

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
