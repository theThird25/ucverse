
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

const announcements = [
  "Your campus. Your community. Your UCverse.",
  "Discover your everyday campus essentials.",
  "Wear your pride. Own your identity.",
];

export default function AnnouncementBar() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent(
        (prev) => (prev + 1) % announcements.length
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const previous = () => {
    setCurrent(
      (prev) =>
        (prev - 1 + announcements.length) %
        announcements.length
    );
  };

  const next = () => {
    setCurrent(
      (prev) => (prev + 1) % announcements.length
    );
  };

  return (
    <div className="bg-black text-white">
      <div className="mx-auto flex min-h-12 max-w-3xl items-center justify-between gap-4 px-4">
        <button
          type="button"
          onClick={previous}
          aria-label="Previous announcement"
          className="p-2 transition-opacity hover:opacity-60"
        >
          <ChevronLeft size={18} />
        </button>

        <div className="flex-1 py-2 text-center">
          <p className="text-xs font-medium sm:text-sm">
            {announcements[current]}
          </p>

          <Link
            to="/shop"
            className="text-xs underline underline-offset-4"
          >
            Shop now
          </Link>
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Next announcement"
          className="p-2 transition-opacity hover:opacity-60"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
