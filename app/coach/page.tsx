import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import DeleteSessionForm from "./DeleteSessionForm";
import LogoutButton from "./LogoutButton";

type CoachPageProps = {
  searchParams: Promise<{ error?: string }>;
};

function parseTimeToMinutes(time: string) {
  const [clock, modifier] = time.split(" ");
  const [rawHour, rawMinute] = clock.split(":").map(Number);

  let hour = rawHour;

  if (modifier === "PM" && hour !== 12) hour += 12;
  if (modifier === "AM" && hour === 12) hour = 0;

  return hour * 60 + rawMinute;
}

function generateTimeOptions() {
  const times: string[] = [];

  for (let hour = 6; hour <= 22; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      if (hour === 22 && minute > 0) break;

      const date = new Date();
      date.setHours(hour, minute, 0, 0);

      times.push(
        date.toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        })
      );
    }
  }

  return times;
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

export default async function CoachPage({ searchParams }: CoachPageProps) {
  const { error } = await searchParams;

  async function createSession(formData: FormData) {
    "use server";

    const id = crypto.randomUUID();
    const title = String(formData.get("title") || "").trim();
    const sessionDate = String(formData.get("session_date") || "").trim();
    const sessionTime = String(formData.get("session_time") || "").trim();
    const price = String(formData.get("price") || "").trim();
    const maxCapacity = Number(formData.get("max_capacity"));
    const durationMinutes = Number(formData.get("duration_minutes"));

    if (
      !title ||
      !sessionDate ||
      !sessionTime ||
      !price ||
      !maxCapacity ||
      !durationMinutes
    ) {
      redirect("/coach?error=missing-fields");
    }

    const newStart = parseTimeToMinutes(sessionTime);
    const newEnd = newStart + durationMinutes;

    const { data: existingSessions, error: existingError } = await supabase
      .from("sessions")
      .select("*")
      .eq("session_date", sessionDate);

    if (existingError) {
      console.error("Load sessions error:", existingError);
      redirect("/coach?error=load-failed");
    }

    const overlaps = (existingSessions || []).some((session) => {
      const existingStart = parseTimeToMinutes(session.session_time);
      const existingEnd =
        existingStart + Number(session.duration_minutes || 60);

      return newStart < existingEnd && existingStart < newEnd;
    });

    if (overlaps) {
      redirect("/coach?error=overlap");
    }

    const { error: insertError } = await supabase.from("sessions").insert({
      id,
      title,
      session_date: sessionDate,
      session_time: sessionTime,
      price,
      max_capacity: maxCapacity,
      duration_minutes: durationMinutes,
    });

    if (insertError) {
      console.error("Create session error:", insertError);
      redirect("/coach?error=save-failed");
    }

    redirect("/coach");
  }

  async function deleteSession(formData: FormData) {
    "use server";

    const id = String(formData.get("id") || "").trim();

    if (!id) {
      redirect("/coach?error=delete-failed");
    }

    const { error } = await supabase.from("sessions").delete().eq("id", id);

    if (error) {
      console.error("Delete session error:", error);
      redirect("/coach?error=delete-failed");
    }

    redirect("/coach");
  }

  const { data: sessions, error: sessionsError } = await supabase
    .from("sessions")
    .select("*")
    .order("session_date", { ascending: true });

  const timeOptions = generateTimeOptions();
  const durationOptions = Array.from({ length: 15 }, (_, i) => (i + 2) * 15);

  const errorMessage =
    error === "missing-fields"
      ? "Please fill out all fields."
      : error === "overlap"
      ? "That session overlaps with an existing session on the same date."
      : error === "load-failed"
      ? "Could not check existing sessions. Please try again."
      : error === "save-failed"
      ? "Could not create the session. Please try again."
      : error === "delete-failed"
      ? "Could not delete the session. Please try again."
      : "";

  return (
    <main className="min-h-screen p-8">
      <div className="mb-6 flex items-center justify-between">
  <h1 className="text-4xl font-bold">Coach Dashboard</h1>
  <LogoutButton />
</div>

      {errorMessage && (
        <div className="mb-6 rounded border border-red-300 bg-red-50 p-3 text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="mb-10">
        <h2 className="mb-4 text-2xl font-semibold">Create Session</h2>

        <form action={createSession} className="max-w-md space-y-4">
          <div>
            <label htmlFor="title" className="mb-1 block font-medium">
              Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              className="w-full rounded border px-3 py-2"
              placeholder="Private Lesson - 90 min"
              required
            />
          </div>

          <div>
            <label htmlFor="session_date" className="mb-1 block font-medium">
              Session Date
            </label>
            <input
              id="session_date"
              name="session_date"
              type="date"
              className="w-full rounded border px-3 py-2"
              required
            />
          </div>

          <div>
            <label htmlFor="session_time" className="mb-1 block font-medium">
              Session Time
            </label>
            <select
              id="session_time"
              name="session_time"
              className="w-full rounded border px-3 py-2"
              required
              defaultValue=""
            >
              <option value="" disabled>
                Select a time
              </option>
              {timeOptions.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="duration_minutes" className="mb-1 block font-medium">
              Duration
            </label>
            <select
              id="duration_minutes"
              name="duration_minutes"
              className="w-full rounded border px-3 py-2"
              required
              defaultValue="60"
            >
              {durationOptions.map((minutes) => (
                <option key={minutes} value={minutes}>
                  {formatDurationLabel(minutes)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="price" className="mb-1 block font-medium">
              Price
            </label>
            <input
              id="price"
              name="price"
              type="text"
              className="w-full rounded border px-3 py-2"
              placeholder="$100"
              required
            />
          </div>

          <div>
            <label htmlFor="max_capacity" className="mb-1 block font-medium">
              Max Capacity
            </label>
            <input
              id="max_capacity"
              name="max_capacity"
              type="number"
              className="w-full rounded border px-3 py-2"
              placeholder="1"
              min="1"
              required
            />
          </div>

          <button
            type="submit"
            className="rounded bg-black px-4 py-2 text-white"
          >
            Create Session
          </button>
        </form>
      </div>

      <div>
        <h2 className="mb-4 text-2xl font-semibold">Current Sessions</h2>

        {sessionsError ? (
          <p className="text-red-600">Failed to load sessions.</p>
        ) : !sessions || sessions.length === 0 ? (
          <p>No sessions yet.</p>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between rounded-lg border p-4"
              >
                <div>
                  <h3 className="text-xl font-semibold">{session.title}</h3>
                  <p>{formatDisplayDate(session.session_date)}</p>
                  <p>{session.session_time}</p>
                  <p>
                    Duration: {formatDurationLabel(session.duration_minutes || 60)}
                  </p>
                  <p>Price: {formatDisplayPrice(session.price)}</p>
                  <p>Capacity: {session.max_capacity}</p>
                </div>

                <DeleteSessionForm id={session.id} action={deleteSession} />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}