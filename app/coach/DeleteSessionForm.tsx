"use client";

type DeleteSessionFormProps = {
  id: string;
  action: (formData: FormData) => void;
};

export default function DeleteSessionForm({
  id,
  action,
}: DeleteSessionFormProps) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        const confirmed = window.confirm(
          "Are you sure you want to delete this session?"
        );

        if (!confirmed) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="rounded border border-red-500 px-3 py-2 text-red-600"
      >
        Delete
      </button>
    </form>
  );
}