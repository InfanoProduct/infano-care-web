import { redirect } from "next/navigation";

export default function CourseCheckoutPage({
  searchParams,
}: {
  searchParams?: { plan?: string };
}) {
  const plan = searchParams?.plan;
  const targetSlug =
    plan === "bundle" ? "complete-growth-bundle" : "girlhood-hernext-foundation";
  redirect(`/checkout?product=${targetSlug}`);
}
