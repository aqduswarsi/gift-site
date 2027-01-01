export const topics = {
  question: "A question",
  gift: "A problem with my gift",
  refund: "A payment or refund",
  removal: "Remove a gift or a photo",
  privacy: "My data or a complaint",
} as const;

export type Topic = keyof typeof topics;

export function isTopic(value: unknown): value is Topic {
  return typeof value === "string" && Object.hasOwn(topics, value);
}
