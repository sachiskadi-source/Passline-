require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");
const MenuItem = require("../models/MenuItem");
const Table = require("../models/Table");
const InventoryItem = require("../models/InventoryItem");
const StaffMember = require("../models/StaffMember");

async function seed() {
  await connectDB();

  console.log("Clearing existing demo collections...");
  await Promise.all([
    User.deleteMany({}),
    MenuItem.deleteMany({}),
    Table.deleteMany({}),
    InventoryItem.deleteMany({}),
    StaffMember.deleteMany({}),
  ]);

  console.log("Creating admin + staff users...");
  const passwordHash = await bcrypt.hash("Passline@123", 10);
  const admin = await User.create({
    name: "Rhea Kamath",
    email: "admin@passline.app",
    passwordHash,
    role: "admin",
    isVerified: true,
  });
  const chef = await User.create({
    name: "Arjun Mehta",
    email: "chef@passline.app",
    passwordHash,
    role: "kitchen",
    isVerified: true,
  });
  const server1 = await User.create({
    name: "Priya Nair",
    email: "server@passline.app",
    passwordHash,
    role: "staff",
    isVerified: true,
  });
  const customer = await User.create({
    name: "Sam Fernandes",
    email: "customer@passline.app",
    passwordHash,
    role: "customer",
    isVerified: true,
    dietaryPreferences: ["vegetarian"],
  });

  await StaffMember.create([
    { user: chef._id, position: "chef", shift: "evening", isOnDuty: true },
    { user: server1._id, position: "server", shift: "evening", isOnDuty: true },
  ]);

  console.log("Seeding inventory...");
  const [tomatoes, paneer, chicken, rice, flour, cheese] = await InventoryItem.create([
    { name: "Tomatoes", unit: "kg", quantityOnHand: 20, reorderThreshold: 5, costPerUnit: 40 },
    { name: "Paneer", unit: "kg", quantityOnHand: 8, reorderThreshold: 3, costPerUnit: 320 },
    { name: "Chicken", unit: "kg", quantityOnHand: 15, reorderThreshold: 5, costPerUnit: 220 },
    { name: "Basmati Rice", unit: "kg", quantityOnHand: 30, reorderThreshold: 8, costPerUnit: 90 },
    { name: "Flour", unit: "kg", quantityOnHand: 25, reorderThreshold: 6, costPerUnit: 45 },
    { name: "Mozzarella", unit: "kg", quantityOnHand: 4, reorderThreshold: 3, costPerUnit: 380 },
  ]);

  console.log("Seeding menu...");
  const menuItems = await MenuItem.create([
    {
      name: "Paneer Tikka",
      category: "Starters",
      description: "Char-grilled cottage cheese marinated in smoky spices.",
      price: 280,
      isVeg: true,
      tags: ["bestseller"],
      prepTimeMinutes: 15,
      linkedInventory: [{ item: paneer._id, qtyPerServing: 0.15 }],
    },
    {
      name: "Chicken Seekh Kebab",
      category: "Starters",
      description: "Minced chicken skewers cooked over open flame.",
      price: 320,
      isVeg: false,
      prepTimeMinutes: 18,
      linkedInventory: [{ item: chicken._id, qtyPerServing: 0.18 }],
    },
    {
      name: "Butter Chicken",
      category: "Mains",
      description: "Slow-cooked chicken in a velvety tomato-butter gravy.",
      price: 420,
      isVeg: false,
      tags: ["chef-special", "bestseller"],
      prepTimeMinutes: 22,
      linkedInventory: [
        { item: chicken._id, qtyPerServing: 0.25 },
        { item: tomatoes._id, qtyPerServing: 0.2 },
      ],
    },
    {
      name: "Paneer Butter Masala",
      category: "Mains",
      description: "Paneer cubes in a rich, mildly spiced tomato gravy.",
      price: 360,
      isVeg: true,
      prepTimeMinutes: 20,
      linkedInventory: [
        { item: paneer._id, qtyPerServing: 0.2 },
        { item: tomatoes._id, qtyPerServing: 0.15 },
      ],
    },
    {
      name: "Margherita Pizza",
      category: "Mains",
      description: "Wood-fired, San Marzano tomato base, fresh mozzarella.",
      price: 380,
      isVeg: true,
      prepTimeMinutes: 16,
      linkedInventory: [
        { item: flour._id, qtyPerServing: 0.25 },
        { item: cheese._id, qtyPerServing: 0.15 },
      ],
    },
    {
      name: "Veg Biryani",
      category: "Mains",
      description: "Layered basmati rice, seasonal vegetables, saffron.",
      price: 310,
      isVeg: true,
      prepTimeMinutes: 25,
      linkedInventory: [{ item: rice._id, qtyPerServing: 0.3 }],
    },
    {
      name: "Gulab Jamun",
      category: "Desserts",
      description: "Warm milk-solid dumplings in cardamom syrup.",
      price: 140,
      isVeg: true,
      prepTimeMinutes: 5,
    },
    {
      name: "Masala Chai",
      category: "Drinks",
      description: "Spiced Assam tea, brewed strong.",
      price: 90,
      isVeg: true,
      prepTimeMinutes: 5,
    },
    {
      name: "Fresh Lime Soda",
      category: "Drinks",
      description: "Sweet, salt, or mixed — made fresh to order.",
      price: 110,
      isVeg: true,
      isAvailable: false, // demonstrates the "temporarily out of stock" live-availability flow
      prepTimeMinutes: 4,
    },
  ]);

  console.log("Seeding tables...");
  await Table.create([
    { number: 1, capacity: 2, zone: "Main Floor" },
    { number: 2, capacity: 2, zone: "Main Floor" },
    { number: 3, capacity: 4, zone: "Main Floor" },
    { number: 4, capacity: 4, zone: "Main Floor" },
    { number: 5, capacity: 6, zone: "Patio" },
    { number: 6, capacity: 2, zone: "Patio" },
    { number: 7, capacity: 4, zone: "Bar" },
    { number: 8, capacity: 8, zone: "Private Room" },
  ]);

  console.log("\nSeed complete. Demo accounts (password: Passline@123):");
  console.log(`  Admin    -> ${admin.email}`);
  console.log(`  Kitchen  -> ${chef.email}`);
  console.log(`  Server   -> ${server1.email}`);
  console.log(`  Customer -> ${customer.email}`);
  console.log(`\nMenu items seeded: ${menuItems.length}`);

  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
