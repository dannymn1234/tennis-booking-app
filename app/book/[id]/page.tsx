import Link from "next/link";
import { supabase } from "@/lib/supabase";

type SessionPageProps = {
  params: Promise<{ id: string }>;
};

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

export default async function SessionDetailPage({ params }: SessionPageProps) {
  const { id } = await params;

  const { data: session, error } = await supabase
    .from("sessions")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !session) {
    return (
      <main className="min-h-screen p-8">
        <h1 className="text-3xl font-bold">Session not found</h1>
      </main>
    );
  }

  const { count } = await supabase
    .from("bookings")
    .select("*", { count: "exact", head: true })
    .eq("session_id", id);

  const remaining = Math.max(session.max_capacity - (count || 0), 0);

  return (
    <main className="min-h-screen p-8">
      <h1 className="mb-4 text-4xl font-bold">{session.title}</h1>
      <p className="mb-2">{formatDisplayDate(session.session_date)}</p>
      <p className="mb-2">{session.session_time}</p>
      <p className="mb-2">
        Duration: {formatDurationLabel(session.duration_minutes || 60)}
      </p>
      <p className="mb-2">Remaining spots: {remaining}</p>
      <p className="mb-2 font-medium">Price: {formatDisplayPrice(session.price)}</p>

      <Link
        href={`/book/${session.id}/reserve`}
        className="mt-6 inline-block rounded bg-black px-4 py-2 text-white"
      >
        Reserve This Spot
      </Link>
    </main>
  );
}