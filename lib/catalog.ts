const samplePhoto = "/preview-portrait.webp";

export const templates = {
  "her-garden": {
    name: "Her Garden",
    price: 49,
    scene: "garden",
    description: "Walk through a valley of flowers from sunset to starlight, then watch fireflies gather into your photo beneath a message written in the stars.",
    sampleName: "Noor",
    sampleMessage: "Remember the first flower we grew on the balcony? Here’s a whole valley for you.",
    cover: "/garden-walk.webp",
    samplePhoto,
  },
  "her-photo": {
    name: "Her Photo",
    price: 29,
    scene: "portrait",
    description: "Watch your photo take shape from thousands of moving characters. Your message appears along the bottom of the portrait.",
    sampleName: "Zara",
    sampleMessage: "You always spot the little things.\nLike the moon in the afternoon sky.\nNow I look for it too.",
    cover: samplePhoto,
    samplePhoto,
  },
} as const;

export type Category = keyof typeof templates;

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && Object.hasOwn(templates, value);
}

export function createPath(category: Category) {
  return `/create/${category}`;
}

export function demoPath(category: Category) {
  return `/demo/${category}`;
}

export const categories = Object.keys(templates) as Category[];
export const startingPrice = Math.min(...categories.map(key => templates[key].price));

export function priceInPaise(category: Category) {
  return templates[category].price * 100;
}

// Older shared links and saved checkout sessions may still use the original name.
export const legacyPhoto = "her-eyes";
export function resolveCategory(value: unknown): Category | undefined {
  if (value === legacyPhoto) return "her-photo";
  return isCategory(value) ? value : undefined;
}

export const termsVersion = "2027-01-01-v4";

export const unpaidMinutes = 30;
export const maxPhotos = 1;
export const maxPhotoBytes = 400 * 1024;
export const day = 86_400_000;
