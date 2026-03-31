import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";

type ReservePageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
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

export default async function ReservePage({
  params,
  searchParams,
}: ReservePageProps) {
  const { id } = await params;
  const { error } = await searchParams;

  const { data: session, error: sessionError } = await supabase
    .from("sessions")
    .select("*")
    .eq("id", id)
    .single();

  if (sessionError || !session) {
    return (
      <main className="min-h-screen p-8">
        <h1 className="text-3xl font-bold">Session not found</h1>
      </main>
    );
  }

  const { count } = await supabase
    .from("bookings")
    .select("*", { count: "exact", head: true })
    .eq("session_id", session.id);

  const remaining = Math.max(session.max_capacity - (count || 0), 0);

  async function submitReservation(formData: FormData) {
    "use server";

    const studentName = String(formData.get("name") || "").trim();
    const studentEmail = String(formData.get("email") || "").trim();

    if (!studentName || !studentEmail) {
      redirect(`/book/${session.id}/reserve?error=missing-fields`);
    }

    const { count, error: countError } = await supabase
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .eq("session_id", session.id);

    if (countError) {
      console.error("Supabase count error:", countError);
      redirect(`/book/${session.id}/reserve?error=capacity-check-failed`);
    }

    if ((count ?? 0) >= session.max_capacity) {
      redirect(`/book/${session.id}/reserve?error=full`);
    }

    const { error: insertError } = await supabase.from("bookings").insert({
      session_id: session.id,
      session_title: session.title,
      session_date: session.session_date,
      session_time: session.session_time,
      student_name: studentName,
      student_email: studentEmail,
    });

    if (insertError) {
      console.error("Supabase insert error:", insertError);
      redirect(`/book/${session.id}/reserve?error=save-failed`);
    }

    redirect("/thank-you");
  }

  const errorMessage =
    error === "full"
      ? "This session is already full."
      : error === "missing-fields"
      ? "Please fill out both your name and email."
      : error === "capacity-check-failed"
      ? "We couldn’t check remaining spots. Please try again."
      : error === "save-failed"
      ? "We couldn’t save your reservation. Please try again."
      : "";

  return (
    <main className="min-h-screen p-8">
      <h1 className="mb-4 text-4xl font-bold">Reserve Your Spot</h1>

      <div className="mb-6 rounded-lg border p-4">
        <h2 className="text-2xl font-semibold">{session.title}</h2>
        <p className="mt-2">{formatDisplayDate(session.session_date)}</p>
        <p>{session.session_time}</p>
        <p>Duration: {formatDurationLabel(session.duration_minutes || 60)}</p>
        <p>Remaining spots: {remaining}</p>
        <p className="font-medium">Price: {formatDisplayPrice(session.price)}</p>
      </div>

      {errorMessage && (
        <div className="mb-6 rounded border border-red-300 bg-red-50 p-3 text-red-700">
          {errorMessage}
        </div>
      )}

      <form action={submitReservation} className="max-w-md space-y-4">
        <div>
          <label htmlFor="name" className="mb-1 block font-medium">
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            className="w-full rounded border px-3 py-2"
            placeholder="Your name"
            required
          />
        </div>

        <div>
          <label htmlFor="email" className="mb-1 block font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className="w-full rounded border px-3 py-2"
            placeholder="you@example.com"
            required
          />
        </div>

        <button
          type="submit"
          className="rounded bg-black px-4 py-2 text-white"
        >
          Submit Reservation
        </button>
      </form>
    </main>
  );
}