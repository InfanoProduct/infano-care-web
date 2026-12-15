import Link from 'next/link';

export default function DashboardNotFound() {
  return (
    <section className="mx-auto max-w-lg px-5 py-16 text-center">
      <h1 className="h-display text-3xl">This dashboard page could not be found</h1>
      <Link href="/dashboard" className="btn mt-5">Back to the dashboard</Link>
    </section>
  );
}
