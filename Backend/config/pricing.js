const SIZE_PRICES = {
  Small: 0,
  Medium: 60,
  Large: 120,
};

const MILK_PRICES = {
  Whole: 0,
  Skim: 0,
  Oat: 50,
  Almond: 50,
};

const SUGAR_LEVELS = ["0%", "50%", "100%"];

const ADDON_PRICES = {
  "Extra Shot": 80,
  "Whipped Cream": 40,
  "Vanilla Syrup": 40,
  "Caramel Drizzle": 40,
};

function calculateItemUnitPrice(basePrice, customizations = {}) {
  const size = SIZE_PRICES[customizations.size] !== undefined ? customizations.size : "Small";
  const milk = MILK_PRICES[customizations.milk] !== undefined ? customizations.milk : "Whole";
  const addons = Array.isArray(customizations.addons) ? customizations.addons : [];

  const addonsTotal = addons.reduce((sum, addon) => {
    return sum + (ADDON_PRICES[addon] || 0);
  }, 0);

  return Number(basePrice) + SIZE_PRICES[size] + MILK_PRICES[milk] + addonsTotal;
}

module.exports = {
  SIZE_PRICES,
  MILK_PRICES,
  SUGAR_LEVELS,
  ADDON_PRICES,
  calculateItemUnitPrice,
};
