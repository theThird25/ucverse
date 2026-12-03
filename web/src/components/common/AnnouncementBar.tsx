import { Link } from "react-router-dom";

export default function AnnouncementBar() {
  return (
    <section className="border-y border-border bg-secondary px-4 py-4 text-center">

      <p className="text-sm font-medium">
        Your campus. Your community. Your UCverse.
      </p>

      <Link
        to="/shop"
        className="mt-1 inline-block text-xs font-semibold underline underline-offset-4"
      >
        Explore the collection
      </Link>

    </section>
  );
}