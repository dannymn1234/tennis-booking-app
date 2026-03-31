import { supabase } from "@/lib/supabase";

type Booking = {
  id: number;
  session_id: string;
  session_title: string;
  session_date: string;
  session_time: string;
  student_name: string;
  student_email: string;
};

export default async function BookingsPage() {
  const { data: bookings, error } = await supabase
    .from("bookings")
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    return (
      <main className="min-h-screen p-8">
        <h1 className="mb-4 text-4xl font-bold">Bookings</h1>
        <p className="text-red-600">Failed to load bookings.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8">
      <h1 className="mb-6 text-4xl font-bold">Bookings</h1>

      {!bookings || bookings.length === 0 ? (
        <p>No bookings yet.</p>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking: Booking) => (
            <div key={booking.id} className="rounded-lg border p-4 shadow-sm">
              <h2 className="text-2xl font-semibold">{booking.session_title}</h2>
              <p className="mt-2">Date: {booking.session_date}</p>
              <p>Time: {booking.session_time}</p>
              <p>Student: {booking.student_name}</p>
              <p>Email: {booking.student_email}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}