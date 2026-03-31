import Link from "next/link";
import { supabase } from "@/lib/supabase";

function formatDisplayDate(dateString: string) {
  const date = new Date(`${dateString}T00:00:00`);

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatDisplayPrice(price: string) {
  const trimmed = price.trim();

  if (trimmed.startsWith("$")) {
    return trimmed;
  }

  const amount = Number(trimmed);

  if (Number.isNaN(amount)) {
    return trimmed;
  }

  return `$${amount}`;
}

function formatDurationLabel(minutes: number) {
  if (minutes < 60) {
    return `${minutes} minutes`;
  }

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  let label = `${hours} ${hours === 1 ? "hour" : "hours"}`;

  if (mins > 0) {
    label += ` ${mins} minutes`;
  }

  return label;
}

export default async function BookPage() {
  const { data: sessions, error: sessionsError } = await supabase
    .from("sessions")
    .select("*")
    .order("session_date", { ascending: true });

  const { data: bookings, error: bookingsError } = await supabase
    .from("bookings")
    .select("session_id");

  if (sessionsError || bookingsError) {
    return <div className="p-8">Failed to load sessions</div>;
  }

  const bookingCounts = new Map<string, number>();

  for (const booking of bookings || []) {
    const current = bookingCounts.get(booking.session_id) || 0;
    bookingCounts.set(booking.session_id, current + 1);
  }

  return (
    <main className="min-h-screen p-8">
      <h1 className="mb-6 text-4xl font-bold">Book a Session</h1>

      <div className="space-y-4">
        {sessions?.map((session) => {
          const booked = bookingCounts.get(session.id) || 0;
          const remaining = Math.max(session.max_capacity - booked, 0);

          return (
            <Link
              key={session.id}
              href={`/book/${session.id}`}
              className="block rounded-lg border p-4 shadow-sm hover:bg-gray-50"
            >
              <h2 className="text-2xl font-semibold">{session.title}</h2>
              <p className="mt-2">{formatDisplayDate(session.session_date)}</p>
              <p>{session.session_time}</p>
              <p>Duration: {formatDurationLabel(session.duration_minutes || 60)}</p>
              <p>Remaining spots: {remaining}</p>
              <p className="font-medium">Price: {formatDisplayPrice(session.price)}</p>
            </Link>
          );
        })}
      </div>
    </main>
  );
}