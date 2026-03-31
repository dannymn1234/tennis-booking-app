import { redirect } from "next/navigation";
import { cookies } from "next/headers";

type CoachLoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function CoachLoginPage({
  searchParams,
}: CoachLoginPageProps) {
  const { error } = await searchParams;

  async function login(formData: FormData) {
    "use server";

    const password = String(formData.get("password") || "").trim();
    const correctPassword = process.env.COACH_PASSWORD;

    if (!correctPassword || password !== correctPassword) {
      redirect("/coach-login?error=invalid-password");
    }

    const cookieStore = await cookies();
    cookieStore.set("coach-auth", "authenticated", {
      httpOnly: true,
      secure: false,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    redirect("/coach");
  }

  return (
    <main className="min-h-screen p-8">
      <div className="mx-auto max-w-md rounded-lg border p-6">
        <h1 className="mb-4 text-3xl font-bold">Coach Login</h1>

        {error === "invalid-password" && (
          <div className="mb-4 rounded border border-red-300 bg-red-50 p-3 text-red-700">
            Incorrect password.
          </div>
        )}

        <form action={login} className="space-y-4">
          <div>
            <label htmlFor="password" className="mb-1 block font-medium">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className="w-full rounded border px-3 py-2"
              required
            />
          </div>

          <button
            type="submit"
            className="rounded bg-black px-4 py-2 text-white"
          >
            Log In
          </button>
        </form>
      </div>
    </main>
  );
}