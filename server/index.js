require("dotenv").config();

const path = require("path");
const crypto = require("crypto");
const fs = require("fs");
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const { rateLimit } = require("express-rate-limit");
const { z } = require("zod");
const defaultContent = require("./defaultContent");
const { normalizeAuditUrl, runSiteAudit } = require("./siteAudit");

const app = express();
const port = Number(process.env.PORT || 5000);
const isDevelopment = process.env.NODE_ENV !== "production";
const jwtSecret = process.env.JWT_SECRET || (isDevelopment ? crypto.randomBytes(48).toString("hex") : "");
const adminSetupKey = process.env.ADMIN_SETUP_KEY || (isDevelopment ? crypto.randomBytes(24).toString("hex") : "");
if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error("Set JWT_SECRET to a random value of at least 32 characters.");
}
if (!adminSetupKey || adminSetupKey.length < 12) throw new Error("Set ADMIN_SETUP_KEY to a private value of at least 12 characters.");

mongoose.set("strictQuery", true);
const adminSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true }
}, { timestamps: true });
const contentSchema = new mongoose.Schema({
  data: { type: mongoose.Schema.Types.Mixed, required: true }
}, { timestamps: true });
const leadSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  business: { type: String, trim: true, maxlength: 160, default: "" },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  whatsapp: { type: String, trim: true, maxlength: 32, default: "" },
  service: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  budget: { type: String, trim: true, maxlength: 80, default: "" },
  timeline: { type: String, trim: true, maxlength: 80, default: "" },
  status: { type: String, enum: ["new", "contacted", "qualified", "closed"], default: "new" }
}, { timestamps: true });

const Admin = mongoose.model("Admin", adminSchema);
const Content = mongoose.model("Content", contentSchema);
const Lead = mongoose.model("Lead", leadSchema);

app.set("trust proxy", process.env.TRUST_PROXY === "1" ? 1 : false);
app.use(express.json({ limit: "256kb" }));
app.use(cookieParser());

const setupLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: "draft-7", legacyHeaders: false });
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: "draft-7", legacyHeaders: false });
const leadLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 8, standardHeaders: "draft-7", legacyHeaders: false });
const auditLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 3, standardHeaders: "draft-7", legacyHeaders: false });
const auditCache = new Map();

const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const safeEqual = (left, right) => {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

function requireAdmin(req, res, next) {
  const token = req.cookies.codecanvas_admin;
  if (!token) return res.status(401).json({ message: "Please sign in to continue." });
  try {
    const payload = jwt.verify(token, jwtSecret);
    req.adminId = payload.sub;
    return next();
  } catch {
    return res.status(401).json({ message: "Your session has expired. Please sign in again." });
  }
}

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.get("/api/auth/status", asyncRoute(async (req, res) => {
  const [adminExists, setupKeyAvailable] = await Promise.all([
    Admin.exists({}),
    Promise.resolve(adminSetupKey.length >= 12)
  ]);
  res.json({ setupAvailable: !adminExists && setupKeyAvailable });
}));

app.post("/api/auth/setup", setupLimiter, asyncRoute(async (req, res) => {
  const input = z.object({
    email: z.string().email().max(254),
    password: z.string().min(12).max(128),
    setupKey: z.string().min(1).max(256)
  }).safeParse(req.body);
  if (!input.success) return res.status(400).json({ message: "Enter a valid email, a 12-character password, and the setup key." });
  if (!safeEqual(input.data.setupKey, adminSetupKey)) {
    return res.status(403).json({ message: "The setup key is invalid or setup is not configured." });
  }
  if (await Admin.exists({})) return res.status(409).json({ message: "An admin account has already been created." });
  const passwordHash = await bcrypt.hash(input.data.password, 12);
  const admin = await Admin.create({ email: input.data.email.toLowerCase(), passwordHash });
  const token = jwt.sign({ sub: admin.id }, jwtSecret, { expiresIn: "8h" });
  res.cookie("codecanvas_admin", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 8 * 60 * 60 * 1000,
    path: "/"
  });
  res.status(201).json({ email: admin.email });
}));

app.post("/api/auth/login", loginLimiter, asyncRoute(async (req, res) => {
  const input = z.object({
    email: z.string().email().max(254),
    password: z.string().min(1).max(128)
  }).safeParse(req.body);
  if (!input.success) return res.status(400).json({ message: "Enter a valid email and password." });
  const admin = await Admin.findOne({ email: input.data.email.toLowerCase() });
  if (!admin || !(await bcrypt.compare(input.data.password, admin.passwordHash))) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }
  const token = jwt.sign({ sub: admin.id }, jwtSecret, { expiresIn: "8h" });
  res.cookie("codecanvas_admin", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 8 * 60 * 60 * 1000,
    path: "/"
  });
  res.json({ email: admin.email });
}));

app.get("/api/auth/me", requireAdmin, asyncRoute(async (req, res) => {
  const admin = await Admin.findById(req.adminId).select("email");
  if (!admin) return res.status(401).json({ message: "Admin account no longer exists." });
  res.json({ email: admin.email });
}));

app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("codecanvas_admin", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
  res.status(204).end();
});

app.get("/api/content", asyncRoute(async (req, res) => {
  let content = await Content.findOne();
  if (!content) content = await Content.create({ data: defaultContent });
  const saved = content.data || {};
  res.json({
    ...defaultContent,
    ...saved,
    site: { ...defaultContent.site, ...(saved.site || {}) },
    socials: { ...defaultContent.socials, ...(saved.socials || {}) }
  });
}));

const contentSections = new Set(Object.keys(defaultContent));
app.put("/api/content/:section", requireAdmin, asyncRoute(async (req, res) => {
  const { section } = req.params;
  if (!contentSections.has(section)) return res.status(404).json({ message: "That content section does not exist." });
  const parsed = z.object({ value: z.union([z.record(z.unknown()), z.array(z.unknown())]) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Content must be a valid object or list." });
  const value = parsed.data.value;
  const expectedArray = ["services", "projects", "packages", "process", "stats", "testimonials", "faqs", "industries"].includes(section);
  if (expectedArray !== Array.isArray(value)) return res.status(400).json({ message: "This section has an invalid content format." });
  let content = await Content.findOne();
  if (!content) content = await Content.create({ data: defaultContent });
  content.data[section] = value;
  content.markModified("data");
  await content.save();
  res.json({ section, value: content.data[section] });
}));

app.post("/api/leads", leadLimiter, asyncRoute(async (req, res) => {
  if (typeof req.body.website === "string" && req.body.website.trim()) return res.status(200).json({ message: "Thanks — your message is on its way." });
  const input = z.object({
    name: z.string().trim().min(2).max(120),
    business: z.string().trim().max(160).optional().default(""),
    email: z.string().trim().email().max(254),
    whatsapp: z.string().trim().max(32).optional().default(""),
    service: z.string().trim().min(2).max(120),
    description: z.string().trim().min(10).max(5000),
    budget: z.string().trim().max(80).optional().default(""),
    timeline: z.string().trim().max(80).optional().default("")
  }).safeParse(req.body);
  if (!input.success) return res.status(400).json({ message: "Please check the required fields and try again." });
  await Lead.create(input.data);
  res.status(201).json({ message: "Thanks for reaching out. We’ll be in touch soon." });
}));

app.post("/api/audit", auditLimiter, asyncRoute(async (req, res) => {
  const input = z.object({ url: z.string().trim().min(1).max(2048) }).safeParse(req.body);
  if (!input.success) return res.status(400).json({ message: "Enter the website URL you want checked." });
  try {
    const url = normalizeAuditUrl(input.data.url).toString();
    const cached = auditCache.get(url);
    if (cached && cached.expiresAt > Date.now()) return res.json(cached.result);
    const result = await runSiteAudit(url);
    auditCache.set(url, { result, expiresAt: Date.now() + 10 * 60 * 1000 });
    if (auditCache.size > 100) auditCache.delete(auditCache.keys().next().value);
    res.json(result);
  } catch (error) {
    res.status(error.statusCode || 422).json({
      message: error.statusCode ? error.message : "The site could not be checked right now. Confirm the URL and try again."
    });
  }
}));

app.get("/api/leads", requireAdmin, asyncRoute(async (req, res) => {
  const leads = await Lead.find().sort({ createdAt: -1 }).limit(500).lean();
  res.json(leads);
}));

app.patch("/api/leads/:id", requireAdmin, asyncRoute(async (req, res) => {
  const input = z.object({ status: z.enum(["new", "contacted", "qualified", "closed"]) }).safeParse(req.body);
  if (!input.success) return res.status(400).json({ message: "Choose a valid lead status." });
  const lead = await Lead.findByIdAndUpdate(req.params.id, { status: input.data.status }, { new: true, runValidators: true });
  if (!lead) return res.status(404).json({ message: "Inquiry not found." });
  res.json(lead);
}));

app.delete("/api/leads/:id", requireAdmin, asyncRoute(async (req, res) => {
  const lead = await Lead.findByIdAndDelete(req.params.id);
  if (!lead) return res.status(404).json({ message: "Inquiry not found." });
  res.status(204).end();
}));

app.use("/api", (req, res) => res.status(404).json({ message: "API endpoint not found." }));

if (process.env.NODE_ENV === "production") {
  const distPath = path.join(__dirname, "..", "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => res.sendFile(path.join(distPath, "index.html")));
}

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ message: err.status ? err.message : "Something went wrong. Please try again." });
});

let localMongo;
let httpServer;

async function connectDatabase() {
  if (process.env.MONGODB_URI) return mongoose.connect(process.env.MONGODB_URI);
  if (!isDevelopment) throw new Error("MONGODB_URI is required in production.");
  const { MongoMemoryServer } = require("mongodb-memory-server");
  const dataPath = path.join(__dirname, "..", ".data", "mongo");
  fs.mkdirSync(dataPath, { recursive: true });
  localMongo = await MongoMemoryServer.create({
    instance: { dbPath: dataPath, storageEngine: "wiredTiger" }
  });
  console.log(`Local MongoDB data is stored in ${dataPath}`);
  return mongoose.connect(localMongo.getUri("codecanvas"));
}

async function start() {
  await connectDatabase();
  const host = isDevelopment ? "127.0.0.1" : "0.0.0.0";
  httpServer = app.listen(port, host, () => {
    console.log(`CodeCanvas API listening on http://${host}:${port}`);
    if (isDevelopment && !process.env.ADMIN_SETUP_KEY) {
      console.log(`First admin setup key: ${adminSetupKey}`);
    }
  });
}

start().catch((error) => {
  console.error("Could not start CodeCanvas API:", error.message);
  process.exitCode = 1;
});

async function shutdown() {
  if (httpServer) await new Promise((resolve) => httpServer.close(resolve));
  await mongoose.disconnect();
  if (localMongo) await localMongo.stop();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
