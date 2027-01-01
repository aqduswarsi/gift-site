import { redirect } from "next/navigation";
import { createPath, resolveCategory } from "@/lib/catalog";

export default async function CreateRedirect({ searchParams }: { searchParams: Promise<{ template?: string }> }) {
  const { template } = await searchParams;
  const category = resolveCategory(template);
  redirect(category ? createPath(category) : "/#templates");
}
