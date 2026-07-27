const Order = require("../models/Order");
const MenuItem = require("../models/MenuItem");
const InventoryItem = require("../models/InventoryItem");
const { forecastDemand, predictStockouts } = require("../utils/forecast");

// GET /api/ai/forecast — demand forecasting per dish, works offline (no API key needed)
async function demandForecast(req, res, next) {
  try {
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const orders = await Order.find({ createdAt: { $gte: since } }).select("items placedAt createdAt");
    const menuItems = await MenuItem.find();

    const forecasts = forecastDemand(orders, menuItems);
    res.json({ forecasts, basedOnDays: 30, basedOnOrders: orders.length });
  } catch (err) {
    next(err);
  }
}

// GET /api/ai/stockouts — predicts which inventory items are at risk
async function stockoutPredictions(req, res, next) {
  try {
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const orders = await Order.find({ createdAt: { $gte: since } }).select("items placedAt createdAt");
    const menuItems = await MenuItem.find();
    const inventoryItems = await InventoryItem.find();

    const forecasts = forecastDemand(orders, menuItems);
    const alerts = predictStockouts(inventoryItems, forecasts, menuItems);
    res.json({ alerts });
  } catch (err) {
    next(err);
  }
}

// POST /api/ai/assistant — chat endpoint for staff/customer AI assistant.
// Uses Gemini if GEMINI_API_KEY is set; otherwise falls back to a rule-based
// assistant grounded in live restaurant data, so the feature still works
// with zero external configuration.
async function assistant(req, res, next) {
  try {
    const { message, context } = req.body; // context: "customer" | "staff"
    if (!message) return res.status(400).json({ message: "Message is required." });

    if (process.env.GEMINI_API_KEY) {
      const reply = await askGemini(message, context, req.user);
      return res.json({ reply, source: "gemini" });
    }

    const reply = await ruleBasedAssistant(message, context);
    res.json({ reply, source: "rule-based" });
  } catch (err) {
    next(err);
  }
}

async function askGemini(message, context, user) {
  const systemPrompt =
    context === "staff"
      ? "You are Passline's kitchen/floor assistant. Answer restaurant-staff questions briefly and practically."
      : "You are Passline's dining assistant. Help guests with menu questions, dietary needs, and recommendations. Be warm and concise.";

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;
  const body = {
    contents: [{ parts: [{ text: `${systemPrompt}\n\nUser (${user?.name || "guest"}): ${message}` }] }],
  };

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  return (
    data?.candidates?.[0]?.content?.parts?.[0]?.text ||
    "Sorry, I couldn't come up with a response just now — please try again."
  );
}

/** Simple grounded fallback so the assistant works without any external API key. */
async function ruleBasedAssistant(message, context) {
  const lower = message.toLowerCase();

  if (lower.includes("recommend") || lower.includes("suggest")) {
    const top = await MenuItem.find({ isAvailable: true }).sort({ ordersServedTotal: -1 }).limit(3);
    if (!top.length) return "We don't have enough order history yet to make a personalized recommendation.";
    return `Based on what's popular right now, I'd recommend: ${top.map((i) => i.name).join(", ")}.`;
  }

  if (lower.includes("vegan") || lower.includes("vegetarian") || lower.includes("veg")) {
    const vegItems = await MenuItem.find({ isVeg: true, isAvailable: true }).limit(5);
    return vegItems.length
      ? `Here are some vegetarian options available now: ${vegItems.map((i) => i.name).join(", ")}.`
      : "We don't have vegetarian items marked available right now — please check with staff.";
  }

  if (lower.includes("available") || lower.includes("out of stock") || lower.includes("stock")) {
    const unavailable = await MenuItem.find({ isAvailable: false }).limit(10);
    return unavailable.length
      ? `Currently unavailable: ${unavailable.map((i) => i.name).join(", ")}.`
      : "Everything on the menu is currently available.";
  }

  if (context === "staff" && (lower.includes("busy") || lower.includes("wait"))) {
    return "Check the Tables and Analytics tabs for live occupancy and average wait time — I can also break down demand forecasts under AI Insights.";
  }

  return "I can help with menu recommendations, dietary options, item availability, and (for staff) demand insights. What would you like to know?";
}

module.exports = { demandForecast, stockoutPredictions, assistant };
