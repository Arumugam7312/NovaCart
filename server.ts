import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { createServer } from "http";
import { Server } from "socket.io";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: `file:${path.join(__dirname, "prisma/dev.db")}`,
    },
  },
});

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
  },
});

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret";

app.use(express.json());

// --- Socket.io Logic ---

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.on("join-order", (orderId) => {
    socket.join(`order-${orderId}`);
    console.log(`User joined room: order-${orderId}`);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// --- Middleware ---

const authenticate = async (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user) return res.status(401).json({ error: "User not found" });
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

const isAdmin = (req: any, res: any, next: any) => {
  if (req.user.role !== "ADMIN") return res.status(403).json({ error: "Admin only" });
  next();
};

const isDeveloper = (req: any, res: any, next: any) => {
  if (req.user.role !== "DEVELOPER" && req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Developer only" });
  }
  next();
};

const broadcastStats = async () => {
  const totalRevenue = await prisma.order.aggregate({ _sum: { finalAmount: true } });
  const totalOrders = await prisma.order.count();
  const totalUsers = await prisma.user.count();
  const totalProducts = await prisma.product.count();

  io.emit("stats-updated", {
    revenue: totalRevenue._sum.finalAmount || 0,
    orders: totalOrders,
    users: totalUsers,
    products: totalProducts,
  });
};

// --- Auth Routes ---

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, cart: { create: {} } },
    });
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(400).json({ error: "User already exists" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.get("/api/auth/me", authenticate, (req: any, res) => {
  res.json({ user: req.user });
});

// --- Product Routes ---

app.get("/api/products", async (req, res) => {
  const { category, minPrice, maxPrice, search } = req.query;
  const products = await prisma.product.findMany({
    where: {
      categoryId: category as string || undefined,
      price: {
        gte: minPrice ? parseFloat(minPrice as string) : undefined,
        lte: maxPrice ? parseFloat(maxPrice as string) : undefined,
      },
      name: {
        contains: search as string || undefined,
      },
    },
    include: { category: true, variants: true },
  });
  res.json(products);
});

app.get("/api/products/:id", async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { id: req.params.id },
    include: { category: true, variants: true, reviews: { include: { user: true } } },
  });
  res.json(product);
});

// --- Category Routes ---

app.get("/api/categories", async (req, res) => {
  const categories = await prisma.category.findMany();
  res.json(categories);
});

// --- Cart Routes ---

app.get("/api/cart", authenticate, async (req: any, res) => {
  const cart = await prisma.cart.findUnique({
    where: { userId: req.user.id },
    include: { items: { include: { product: true } } },
  });
  res.json(cart);
});

// --- Wishlist Routes ---

app.get("/api/wishlist", authenticate, async (req: any, res) => {
  const wishlist = await prisma.wishlist.findMany({
    where: { userId: req.user.id },
    include: { product: true },
  });
  res.json(wishlist.map(w => w.product));
});

app.post("/api/wishlist/toggle", authenticate, async (req: any, res) => {
  const { productId } = req.body;
  const existing = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId: req.user.id, productId } },
  });

  if (existing) {
    await prisma.wishlist.delete({
      where: { id: existing.id },
    });
    res.json({ added: false });
  } else {
    await prisma.wishlist.create({
      data: { userId: req.user.id, productId },
    });
    res.json({ added: true });
  }
});

app.post("/api/cart/add", authenticate, async (req: any, res) => {
  const { productId, quantity } = req.body;
  const cart = await prisma.cart.findUnique({ where: { userId: req.user.id } });
  if (!cart) return res.status(404).json({ error: "Cart not found" });

  const existingItem = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, productId },
  });

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId, quantity },
    });
  }
  res.json({ success: true });
});

// --- Order Routes ---

app.post("/api/orders", authenticate, async (req: any, res) => {
  const { paymentMethod, couponCode } = req.body;
  const cart = await prisma.cart.findUnique({
    where: { userId: req.user.id },
    include: { items: { include: { product: true } } },
  });

  if (!cart || cart.items.length === 0) return res.status(400).json({ error: "Cart is empty" });

  let totalAmount = cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  let discount = 0;

  if (couponCode) {
    const coupon = await prisma.coupon.findUnique({ where: { code: couponCode } });
    if (coupon && coupon.isActive && coupon.expiryDate > new Date()) {
      discount = coupon.type === "PERCENTAGE" ? (totalAmount * coupon.discount) / 100 : coupon.discount;
    }
  }

  const finalAmount = Math.max(0, totalAmount - discount);

  const order = await prisma.order.create({
    data: {
      userId: req.user.id,
      totalAmount,
      discount,
      finalAmount,
      paymentMethod,
      items: {
        create: cart.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.product.price,
        })),
      },
    },
  });

  // Clear cart
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

  // Broadcast stats update
  broadcastStats();

  res.json(order);
});

app.get("/api/orders", authenticate, async (req: any, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(orders);
});

// --- Admin Routes ---

app.get("/api/admin/stats", authenticate, isAdmin, async (req, res) => {
  const totalRevenue = await prisma.order.aggregate({ _sum: { finalAmount: true } });
  const totalOrders = await prisma.order.count();
  const totalUsers = await prisma.user.count();
  const totalProducts = await prisma.product.count();

  res.json({
    revenue: totalRevenue._sum.finalAmount || 0,
    orders: totalOrders,
    users: totalUsers,
    products: totalProducts,
  });
});

app.get("/api/admin/orders", authenticate, isAdmin, async (req, res) => {
  const orders = await prisma.order.findMany({
    include: { user: true, items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(orders);
});

app.patch("/api/admin/orders/:id", authenticate, isAdmin, async (req, res) => {
  const { status } = req.body;
  const order = await prisma.order.update({
    where: { id: req.params.id },
    data: { status },
    include: { user: true },
  });

  // Emit real-time update
  io.to(`order-${order.id}`).emit("order-status-updated", {
    orderId: order.id,
    status: order.status,
    updatedAt: order.updatedAt,
  });

  // Broadcast stats update
  broadcastStats();

  res.json(order);
});

// --- Admin Product Routes ---

app.get("/api/admin/coupons", authenticate, isAdmin, async (req, res) => {
  const coupons = await prisma.coupon.findMany();
  res.json(coupons);
});

app.post("/api/admin/coupons", authenticate, isAdmin, async (req, res) => {
  const { code, discount, type, expiryDate } = req.body;
  try {
    const coupon = await prisma.coupon.create({
      data: { code, discount: parseFloat(discount), type, expiryDate: new Date(expiryDate) },
    });
    res.json(coupon);
  } catch (err) {
    res.status(400).json({ error: "Failed to create coupon" });
  }
});

app.delete("/api/admin/coupons/:id", authenticate, isAdmin, async (req, res) => {
  try {
    await prisma.coupon.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: "Failed to delete coupon" });
  }
});

app.post("/api/admin/products", authenticate, isAdmin, async (req, res) => {
  const { name, description, price, stock, images, categoryId } = req.body;
  try {
    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        stock: parseInt(stock),
        images: JSON.stringify(images),
        categoryId,
      },
    });
    io.emit("product-updated", product);
    broadcastStats();
    res.json(product);
  } catch (err) {
    res.status(400).json({ error: "Failed to create product" });
  }
});

app.put("/api/admin/products/:id", authenticate, isAdmin, async (req, res) => {
  const { name, description, price, stock, images, categoryId } = req.body;
  try {
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        name,
        description,
        price: parseFloat(price),
        stock: parseInt(stock),
        images: JSON.stringify(images),
        categoryId,
      },
    });
    io.emit("product-updated", product);
    res.json(product);
  } catch (err) {
    res.status(400).json({ error: "Failed to update product" });
  }
});

app.delete("/api/admin/products/:id", authenticate, isAdmin, async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: req.params.id } });
    io.emit("product-deleted", req.params.id);
    broadcastStats();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: "Failed to delete product" });
  }
});

// --- Developer Routes ---

app.get("/api/developer/logs", authenticate, isDeveloper, async (req, res) => {
  // Mock logs for demonstration
  const logs = [
    { id: 1, level: "INFO", message: "Server started on port 3000", timestamp: new Date().toISOString() },
    { id: 2, level: "DEBUG", message: "Prisma client initialized", timestamp: new Date().toISOString() },
    { id: 3, level: "WARN", message: "High memory usage detected", timestamp: new Date().toISOString() },
  ];
  res.json(logs);
});

app.get("/api/developer/system-stats", authenticate, isDeveloper, async (req, res) => {
  res.json({
    cpu: Math.floor(Math.random() * 100),
    memory: Math.floor(Math.random() * 100),
    uptime: process.uptime(),
    nodeVersion: process.version,
  });
});

// --- Vite Integration ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
