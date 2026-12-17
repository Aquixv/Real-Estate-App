export const NIGERIAN_STATES = [
  "Lagos",
  "Abuja",
  "Rivers",
  "Oyo",
  "Ogun",
  "Enugu",
];

export const STATE_OPTIONS = [
  { label: "Any state", value: "All" },
  ...NIGERIAN_STATES.map((st) => ({ label: st, value: st })),
];

export const TYPE_OPTIONS = [
  { label: "Any type", value: "All" },
  { label: "Flat / Apartment", value: "Flat / Apartment" },
  { label: "House", value: "House" },
  { label: "Land", value: "Land" },
  { label: "Commercial", value: "Commercial" },
];

export const MAX_PRICE_OPTIONS = [
  { label: "Any price", value: "All" },
  { label: "Up to ₦5M", value: "5000000" },
  { label: "Up to ₦20M", value: "20000000" },
  { label: "Up to ₦200M", value: "200000000" },
  { label: "Up to ₦500M", value: "500000000" },
];
