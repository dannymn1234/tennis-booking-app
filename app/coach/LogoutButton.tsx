"use client";

export default function LogoutButton() {
  async function handleLogout() {
    await fetch("/coach/logout", { method: "POST" });
    window.location.href = "/coach-login";
  }

  return (
    <button
      onClick={handleLogout}
      className="rounded border px-4 py-2"
    >
      Log Out
    </button>
  );
}