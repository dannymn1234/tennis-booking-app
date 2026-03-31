import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <h1 className="mb-4 text-4xl font-bold">Danny Tennis Booking</h1>
      <p className="mb-6 text-lg">
        Book private lessons, group lessons, and live ball sessions.
      </p>

      <div className="flex gap-4">
        <Link
          href="/book"
          className="rounded bg-black px-4 py-2 text-white"
        >
          Book Now
        </Link>

        <Link
          href="/bookings"
          className="rounded border px-4 py-2"
        >
          View Bookings
        </Link>

        <Link
          href="/coach"
          className="rounded border px-4 py-2"
        >
          Coach Dashboard
        </Link>
      </div>
    </main>
  );
}