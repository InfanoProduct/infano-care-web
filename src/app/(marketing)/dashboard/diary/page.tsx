export default function PrivateWritingPaused() {
  return (
    <main className="mx-auto max-w-lg space-y-4 rounded-3xl bg-white p-8">
      <h1 className="text-2xl font-bold">Private writing is paused</h1>
      <p>This page does not open older entries or save new ones. You can still continue your lessons.</p>
      <a className="btn" href="/dashboard/journey">Back to my journey</a>
    </main>
  );
}
