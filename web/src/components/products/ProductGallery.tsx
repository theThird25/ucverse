
import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export default function ProductGallery({
  images,
  productName,
}: ProductGalleryProps) {
  const [selected, setSelected] = useState(0);

  const currentImage =
    images[selected] ?? images[0];

  function previousImage() {
    setSelected(
      (previous) =>
        (previous - 1 + images.length) %
        images.length
    );
  }

  function nextImage() {
    setSelected(
      (previous) =>
        (previous + 1) % images.length
    );
  }

  return (
    <div className="space-y-4">

      {/* Main image */}
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-secondary">
        <img
          src={currentImage}
          alt={`${productName} - image ${selected + 1}`}
          className="h-full w-full object-cover"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={previousImage}
              aria-label="Previous product image"
              className="absolute left-4 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-sm hover:bg-neutral-100"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              type="button"
              onClick={nextImage}
              aria-label="Next product image"
              className="absolute right-4 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-sm hover:bg-neutral-100"
            >
              <ChevronRight size={20} />
            </button>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white px-3 py-1.5 text-xs">
              {selected + 1} / {images.length}
            </div>
          </>
        )}
      </div>

      {/* Image thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`View product image ${index + 1}`}
              aria-pressed={selected === index}
              className={`size-20 shrink-0 overflow-hidden rounded-lg border-2 bg-secondary sm:size-24 ${
                selected === index
                  ? "border-black"
                  : "border-transparent hover:border-neutral-300"
              }`}
            >
              <img
                src={image}
                alt={`${productName} thumbnail ${index + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
