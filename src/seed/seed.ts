// server/src/seed/seed.ts
// Fills the database with demo data for development. Run: npm run seed
// Assumes each model file has a default export (adjust the imports if yours use named exports).
import "dotenv/config";
import mongoose, { Types } from "mongoose";
import bcrypt from "bcrypt";

import User from "../models/User";
import Student from "../models/Student";
import Category from "../models/Category";
import MenuItem from "../models/MenuItem";
import SoldOut from "../models/SoldOut";
import Order from "../models/Order";
import Settings from "../models/Settings";

// Safety: never wipe a live database.
if (process.env.NODE_ENV === "production") {
  console.error("Refusing to seed: NODE_ENV is production.");
  process.exit(1);
}

const PASSWORD: string = process.env.SEED_PASSWORD ?? "Password123!";

type OrderStatus =
  | "pending"
  | "preparing"
  | "ready"
  | "collected"
  | "cancelled";
type PaymentStatus = "unpaid" | "paid" | "refunded";
type OrderLine = [name: string, qty: number];

interface MenuItemSeed {
  name: string;
  description: string;
  price: number; // cents
  categoryId: Types.ObjectId;
  allergens: string[];
  availableDays: number[]; // 1 = Mon ... 5 = Fri
  active: boolean;
}

// Returns the next Mon-Fri date as YYYY-MM-DD (tomorrow or later).
function nextSchoolDay(from: Date = new Date()): string {
  const d = new Date(from);
  do {
    d.setDate(d.getDate() + 1);
  } while (d.getDay() === 0 || d.getDay() === 6);
  return d.toISOString().slice(0, 10);
}

async function seed(): Promise<void> {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is not set in .env");

  await mongoose.connect(uri);
  console.log("Connected. Clearing old demo data...");

  await Promise.all([
    User.deleteMany({}),
    Student.deleteMany({}),
    Category.deleteMany({}),
    MenuItem.deleteMany({}),
    SoldOut.deleteMany({}),
    Order.deleteMany({}),
    Settings.deleteMany({}),
  ]);

  // 1. Settings (single document)
  await Settings.create({
    schoolName: "Demo Primary School",
    cutoffTime: "08:30",
    schoolDays: [1, 2, 3, 4, 5],
    timezone: "Australia/Sydney",
  });

  // 2. Users (one admin, one staff, two parents)
  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const [, , parent1, parent2] = await User.insertMany([
    {
      name: "Admin User",
      email: "admin@test.com",
      passwordHash,
      role: "admin",
      active: true,
    },
    {
      name: "Canteen Staff",
      email: "staff@test.com",
      passwordHash,
      role: "staff",
      active: true,
    },
    {
      name: "Sam Lee",
      email: "parent@test.com",
      passwordHash,
      role: "parent",
      active: true,
    },
    {
      name: "Alex Tran",
      email: "parent2@test.com",
      passwordHash,
      role: "parent",
      active: true,
    },
  ]);

  // 3. Students (children)
  const [mia, leo, noah] = await Student.insertMany([
    {
      parentId: parent1._id,
      name: "Mia Lee",
      className: "5B",
      allergies: ["dairy"],
      dietaryNotes: "",
    },
    {
      parentId: parent1._id,
      name: "Leo Lee",
      className: "2A",
      allergies: [],
      dietaryNotes: "",
    },
    {
      parentId: parent2._id,
      name: "Noah Tran",
      className: "5B",
      allergies: ["peanut"],
      dietaryNotes: "Carries an action plan",
    },
  ]);

  // 4. Categories
  const [lunch, snacks, drinks] = await Category.insertMany([
    { name: "Lunch", sortOrder: 1 },
    { name: "Snacks", sortOrder: 2 },
    { name: "Drinks", sortOrder: 3 },
  ]);

  // 5. Menu items (price in cents)
  const all = [1, 2, 3, 4, 5];
  const menuSeed: MenuItemSeed[] = [
    {
      name: "Chicken Wrap",
      description: "Grilled chicken, lettuce, mayo",
      price: 450,
      categoryId: lunch._id,
      allergens: ["dairy", "gluten"],
      availableDays: all,
      active: true,
    },
    {
      name: "Ham Sandwich",
      description: "Ham, cheese and salad on wholemeal",
      price: 400,
      categoryId: lunch._id,
      allergens: ["gluten", "dairy"],
      availableDays: all,
      active: true,
    },
    {
      name: "Veggie Pizza",
      description: "Tomato, capsicum, cheese",
      price: 500,
      categoryId: lunch._id,
      allergens: ["dairy", "gluten"],
      availableDays: [5],
      active: true,
    },
    {
      name: "Pasta Cup",
      description: "Pasta with tomato sauce",
      price: 480,
      categoryId: lunch._id,
      allergens: ["gluten"],
      availableDays: [1, 2, 3],
      active: true,
    },
    {
      name: "Garden Salad",
      description: "Mixed leaves, cucumber, tomato",
      price: 380,
      categoryId: lunch._id,
      allergens: [],
      availableDays: all,
      active: true,
    },
    {
      name: "Fruit Cup",
      description: "Seasonal fruit pieces",
      price: 250,
      categoryId: snacks._id,
      allergens: [],
      availableDays: all,
      active: true,
    },
    {
      name: "Cheese and Crackers",
      description: "Cheese slices and crackers",
      price: 300,
      categoryId: snacks._id,
      allergens: ["dairy", "gluten"],
      availableDays: all,
      active: true,
    },
    {
      name: "Muesli Bar",
      description: "Oat and honey bar",
      price: 220,
      categoryId: snacks._id,
      allergens: ["gluten", "nuts"],
      availableDays: all,
      active: true,
    },
    {
      name: "Milk",
      description: "250 ml carton",
      price: 200,
      categoryId: drinks._id,
      allergens: ["dairy"],
      availableDays: all,
      active: true,
    },
    {
      name: "Apple Juice",
      description: "250 ml bottle",
      price: 220,
      categoryId: drinks._id,
      allergens: [],
      availableDays: all,
      active: true,
    },
    {
      name: "Old Special (inactive)",
      description: "Kept to test inactive items",
      price: 500,
      categoryId: lunch._id,
      allergens: [],
      availableDays: all,
      active: false,
    },
  ];
  const items = await MenuItem.insertMany(menuSeed);
  const byName = new Map(items.map((i) => [i.name as string, i]));

  const item = (name: string) => {
    const found = byName.get(name);
    if (!found) throw new Error(`Seed menu item not found: ${name}`);
    return found;
  };

  // 6. Sold-out example for the next school day
  const pickupDate = nextSchoolDay();
  await SoldOut.create({
    menuItemId: item("Garden Salad")._id,
    date: pickupDate,
  });

  // 7. Sample orders for the next school day (price stored at time of order)
  function makeOrder(
    parentId: Types.ObjectId,
    studentId: Types.ObjectId,
    lines: OrderLine[],
    status: OrderStatus,
    paymentStatus: PaymentStatus,
  ) {
    const orderItems = lines.map(([name, qty]) => {
      const menuItem = item(name);
      return {
        menuItemId: menuItem._id,
        name,
        qty,
        priceAtOrder: menuItem.price as number,
      };
    });
    const total = orderItems.reduce(
      (sum, l) => sum + l.qty * l.priceAtOrder,
      0,
    );
    return {
      parentId,
      studentId,
      pickupDate,
      items: orderItems,
      total,
      status,
      paymentStatus,
    };
  }

  await Order.insertMany([
    makeOrder(
      parent1._id,
      mia._id,
      [
        ["Ham Sandwich", 1],
        ["Fruit Cup", 1],
      ],
      "pending",
      "paid",
    ),
    makeOrder(
      parent1._id,
      leo._id,
      [
        ["Chicken Wrap", 1],
        ["Apple Juice", 1],
      ],
      "preparing",
      "paid",
    ),
    makeOrder(
      parent2._id,
      noah._id,
      [
        ["Pasta Cup", 1],
        ["Milk", 1],
      ],
      "ready",
      "paid",
    ),
    makeOrder(parent2._id, noah._id, [["Fruit Cup", 2]], "pending", "unpaid"),
  ]);

  console.log("Seed complete.");
  console.log(
    `  Logins (password: ${PASSWORD}): admin@test.com, staff@test.com, parent@test.com, parent2@test.com`,
  );
  console.log(`  Sample orders are for ${pickupDate}`);
  await mongoose.disconnect();
}

seed().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
