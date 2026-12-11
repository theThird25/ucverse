
import { useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  Package,
} from "lucide-react";

interface Props {
  productName: string;
  image: string;
  images: string[];
}

export default function ProductImageGallery({
  productName,
  image,
  images,
}: Props) {
  const gallery = [
    ...new Set(
      [image, ...images].filter(Boolean)
    ),
  ];

  const [selectedIndex, setSelectedIndex] =
    useState(0);

  const [failedImages, setFailedImages] =
    useState<string[]>([]);

  const activeIndex = Math.min(
    selectedIndex,
    Math.max(0, gallery.length - 1)
  );

  const activeImage =
    gallery[activeIndex];

  function markFailed(source: string) {
    setFailedImages(previous =>
      previous.includes(source)
        ? previous
        : [...previous, source]
    );
  }

  function previousImage() {
    setSelectedIndex(
      (activeIndex - 1 + gallery.length) %
      gallery.length
    );
  }

  function nextImage() {
    setSelectedIndex(
      (activeIndex + 1) % gallery.length
    );
  }

  return (
    <div className="min-w-0 space-y-4">

      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-muted">

        {activeImage &&
          !failedImages.includes(activeImage) ? (

          <img
            key={activeImage}
            src={activeImage}
            alt={`${productName} - image ${activeIndex + 1}`}
            className="h-full w-full object-cover"
            onError={() =>
              markFailed(activeImage)
            }
          />

        ) : (

          <div className="flex h-full flex-col items-center justify-center gap-3 text-muted-foreground">

            <Package className="size-16" />

            <p className="text-sm">
              Image unavailable
            </p>

          </div>
        )}

        {gallery.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous product image"
              onClick={previousImage}
              className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-background shadow-sm"
            >
              <ChevronLeft className="size-5" />
            </button>

            <button
              type="button"
              aria-label="Next product image"
              onClick={nextImage}
              className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-background shadow-sm"
            >
              <ChevronRight className="size-5" />
            </button>

            <span className="absolute bottom-3 right-3 rounded-full bg-background px-3 py-1 text-xs">

              {activeIndex + 1} / {gallery.length}

            </span>
          </>
        )}

      </div>

      {gallery.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">

          {gallery.map((source, index) => (
            <button
              key={source}
              type="button"
              aria-label={`View product image ${index + 1}`}
              aria-pressed={index === activeIndex}
              onClick={() =>
                setSelectedIndex(index)
              }
              className={`aspect-square w-20 shrink-0 overflow-hidden rounded-md border-2 bg-muted ${
                index === activeIndex
                  ? "border-foreground"
                  : "border-transparent"
              }`}
            >

              {!failedImages.includes(source) ? (
                <img
                  src={source}
                  alt={`${productName} thumbnail ${index + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover"
                  onError={() =>
                    markFailed(source)
                  }
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Package className="size-5 text-muted-foreground" />
                </div>
              )}

            </button>
          ))}

        </div>
      )}

    </div>
  );
}
