import Link from "next/link";

export default function ThankYouPage() {
  return (
    <main className="min-h-screen p-8">
      <h1 className="mb-4 text-4xl font-bold">Reservation Submitted</h1>
      <p className="mb-6 text-lg">
        Thanks for submitting your reservation. We’ll confirm your booking soon.
      </p>

      <Link
        href="/book"
        className="rounded bg-black px-4 py-2 text-white"
      >
        Back to Sessions
      </Link>
    </main>
  );
}