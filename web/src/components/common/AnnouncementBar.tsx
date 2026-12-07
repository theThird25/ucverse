import { useEffect, useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";

import { Link } from "react-router-dom";

const announcements = [
  {
    title: "Your campus. Your community. Your UCverse.",
    linkText: "Explore the collection",
    href: "/shop",
  },
  {
    title: "Everyday essentials for every UC journey.",
    linkText: "Discover merchandise",
    href: "/shop",
  },
  {
    title: "Be part of the UCverse community.",
    linkText: "Join us today",
    href: "/register",
  },
];

export default function AnnouncementBar() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (
      paused ||
      hovered ||
      focused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      setCurrent(
        (previous) => (previous + 1) % announcements.length
      );
    }, 5000);

    return () => window.clearInterval(interval);
  }, [paused, hovered, focused]);

  const previousAnnouncement = () => {
    setCurrent(
      (previous) =>
        (previous - 1 + announcements.length) %
        announcements.length
    );
  };

  const nextAnnouncement = () => {
    setCurrent(
      (previous) => (previous + 1) % announcements.length
    );
  };

  const announcement = announcements[current];

  return (
    <section
      aria-label="Store announcements"
      className="border-b border-border bg-secondary"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
    >
      <div className="mx-auto flex min-h-[76px] max-w-3xl items-center justify-between gap-2 px-3 sm:px-6">

        {/* Previous announcement */}
        <button
          type="button"
          onClick={previousAnnouncement}
          aria-label="Previous announcement"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-border"
        >
          <ChevronLeft className="size-5" />
        </button>

        {/* Announcement content */}
        <div
          className="flex-1 py-3 text-center"
          aria-live={paused ? "polite" : "off"}
        >
          <p className="text-xs font-medium sm:text-sm">
            {announcement.title}
          </p>

          <Link
            to={announcement.href}
            className="mt-1 inline-block text-xs font-semibold underline underline-offset-4"
          >
            {announcement.linkText}
          </Link>
        </div>

        {/* Next announcement */}
        <button
          type="button"
          onClick={nextAnnouncement}
          aria-label="Next announcement"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-border"
        >
          <ChevronRight className="size-5" />
        </button>

        {/* Pause rotation */}
        <button
          type="button"
          onClick={() => setPaused((previous) => !previous)}
          aria-label={
            paused ? "Play announcements" : "Pause announcements"
          }
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full hover:bg-border"
        >
          {paused ? (
            <Play className="size-3" />
          ) : (
            <Pause className="size-3" />
          )}
        </button>

      </div>
    </section>
  );
}