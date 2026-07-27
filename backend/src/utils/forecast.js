/**
 * Lightweight, dependency-free forecasting used for the Platinum "Intelligent
 * Operations" features. No external AI call is required for these — they run
 * entirely on the restaurant's own order history, so they still work with
 * zero configuration (no GEMINI_API_KEY needed).
 */

/** Groups orders by calendar day and sums quantity sold per menu item. */
function buildDailyDemand(orders) {
  const byDay = {}; // { 'YYYY-MM-DD': { menuItemId: qty } }
  for (const order of orders) {
    const day = new Date(order.placedAt || order.createdAt).toISOString().slice(0, 10);
    byDay[day] = byDay[day] || {};
    for (const item of order.items) {
      const key = String(item.menuItem);
      byDay[day][key] = (byDay[day][key] || 0) + item.quantity;
    }
  }
  return byDay;
}

/**
 * Simple weighted moving average + linear trend to forecast tomorrow's
 * demand per menu item. Recent days are weighted more heavily.
 */
function forecastDemand(orders, menuItems, daysToProject = 7) {
  const byDay = buildDailyDemand(orders);
  const days = Object.keys(byDay).sort();
  const perItemSeries = {};

  for (const item of menuItems) {
    perItemSeries[item._id] = days.map((d) => byDay[d][item._id] || 0);
  }

  const forecasts = menuItems.map((item) => {
    const series = perItemSeries[item._id] || [];
    if (series.length === 0) {
      return {
        menuItemId: item._id,
        name: item.name,
        predictedUnitsTomorrow: 0,
        trend: "insufficient-data",
        confidence: "low",
        suggestedPrepQty: item.linkedInventory?.length ? 5 : undefined,
      };
    }

    // Weighted moving average over last up-to-14 days, recent days weighted more
    const window = series.slice(-14);
    let weightedSum = 0;
    let weightTotal = 0;
    window.forEach((v, idx) => {
      const weight = idx + 1; // linear recency weighting
      weightedSum += v * weight;
      weightTotal += weight;
    });
    const movingAvg = weightTotal ? weightedSum / weightTotal : 0;

    // Trend: compare first half vs second half average of the window
    const mid = Math.floor(window.length / 2) || 1;
    const firstHalfAvg = avg(window.slice(0, mid));
    const secondHalfAvg = avg(window.slice(mid));
    let trend = "stable";
    if (secondHalfAvg > firstHalfAvg * 1.15) trend = "rising";
    else if (secondHalfAvg < firstHalfAvg * 0.85) trend = "falling";

    const trendMultiplier = trend === "rising" ? 1.12 : trend === "falling" ? 0.9 : 1;
    const predicted = Math.max(0, Math.round(movingAvg * trendMultiplier));

    return {
      menuItemId: item._id,
      name: item.name,
      predictedUnitsTomorrow: predicted,
      trend,
      confidence: window.length >= 7 ? "high" : window.length >= 3 ? "medium" : "low",
      suggestedPrepQty: Math.ceil(predicted * 1.1), // 10% buffer
    };
  });

  return forecasts.sort((a, b) => b.predictedUnitsTomorrow - a.predictedUnitsTomorrow);
}

function avg(arr) {
  if (!arr.length) return 0;
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

/** Estimates wait time for a new reservation/queue entry from recent table turnover. */
function estimateWaitMinutes({ queueLength, avgTableTurnoverMinutes = 45, tablesAvailable = 0 }) {
  if (tablesAvailable > 0) return 0;
  const partiesAheadPerTable = Math.ceil((queueLength + 1) / Math.max(1, queueLength || 1));
  const base = Math.max(5, avgTableTurnoverMinutes * 0.4);
  return Math.round(base + queueLength * (avgTableTurnoverMinutes / 4));
}

/** Flags inventory items likely to run out before the next predicted restock, using forecasted demand. */
function predictStockouts(inventoryItems, forecasts, menuItems) {
  const alerts = [];
  for (const inv of inventoryItems) {
    // Find menu items that consume this inventory item
    const consumers = menuItems.filter((m) =>
      (m.linkedInventory || []).some((li) => String(li.item) === String(inv._id))
    );
    let projectedUsageTomorrow = 0;
    for (const m of consumers) {
      const f = forecasts.find((f) => String(f.menuItemId) === String(m._id));
      const link = m.linkedInventory.find((li) => String(li.item) === String(inv._id));
      if (f && link) projectedUsageTomorrow += f.predictedUnitsTomorrow * link.qtyPerServing;
    }
    const daysOfStockLeft =
      projectedUsageTomorrow > 0 ? inv.quantityOnHand / projectedUsageTomorrow : Infinity;

    if (inv.quantityOnHand <= inv.reorderThreshold || daysOfStockLeft < 2) {
      alerts.push({
        inventoryItemId: inv._id,
        name: inv.name,
        quantityOnHand: inv.quantityOnHand,
        unit: inv.unit,
        projectedUsageTomorrow: Math.round(projectedUsageTomorrow * 10) / 10,
        daysOfStockLeft: Number.isFinite(daysOfStockLeft) ? Math.round(daysOfStockLeft * 10) / 10 : null,
        urgency: inv.quantityOnHand <= inv.reorderThreshold ? "reorder-now" : "monitor",
      });
    }
  }
  return alerts;
}

module.exports = { forecastDemand, estimateWaitMinutes, predictStockouts };
