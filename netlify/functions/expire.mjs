export const config = { schedule: "0 3 * * *" };

export default async function expire() {
  const secret = process.env.CRON_SECRET;
  if (!secret) throw new Error("CRON_SECRET is required");

  const endpoint = new URL("/api/cron/expire", process.env.URL);
  if (endpoint.protocol !== "https:") throw new Error("Expected an HTTPS site URL");

  const response = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${secret}` },
    redirect: "error",
  });
  if (!response.ok) throw new Error(`Gift cleanup returned HTTP ${response.status}`);

  const { processed, failed } = await response.json();
  console.log("Gift cleanup finished", { processed, failed });
}
