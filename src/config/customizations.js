export const SIZE_OPTIONS = [
  { label: 'Small', extra: 0 },
  { label: 'Medium', extra: 60 },
  { label: 'Large', extra: 120 },
];

export const MILK_OPTIONS = [
  { label: 'Whole', extra: 0 },
  { label: 'Skim', extra: 0 },
  { label: 'Oat', extra: 50 },
  { label: 'Almond', extra: 50 },
];

export const SUGAR_LEVELS = ['0%', '50%', '100%'];

export const ADDON_OPTIONS = [
  { label: 'Extra Shot', extra: 80 },
  { label: 'Whipped Cream', extra: 40 },
  { label: 'Vanilla Syrup', extra: 40 },
  { label: 'Caramel Drizzle', extra: 40 },
];

export function calculateUnitPrice(basePrice, customizations = {}) {
  const sizeObj = SIZE_OPTIONS.find((s) => s.label === customizations.size);
  const milkObj = MILK_OPTIONS.find((m) => m.label === customizations.milk);
  const addons = Array.isArray(customizations.addons) ? customizations.addons : [];

  const addonsTotal = addons.reduce((sum, label) => {
    const found = ADDON_OPTIONS.find((a) => a.label === label);
    return sum + (found ? found.extra : 0);
  }, 0);

  return Number(basePrice) + (sizeObj?.extra || 0) + (milkObj?.extra || 0) + addonsTotal;
}

export function formatCustomizationsSummary(customizations = {}) {
  const parts = [
    customizations.size || 'Small',
    `${customizations.milk || 'Whole'} Milk`,
    `${customizations.sugar || '50%'} Sugar`,
  ];

  if (Array.isArray(customizations.addons) && customizations.addons.length > 0) {
    parts.push(customizations.addons.join(', '));
  }

  return parts.join(' • ');
}
