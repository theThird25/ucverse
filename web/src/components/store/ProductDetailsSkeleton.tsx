
export default function ProductDetailsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading product details"
      className="page-container animate-pulse py-10 sm:py-16"
    >

      <div className="mb-8 h-4 w-48 rounded bg-muted" />

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">

        <div className="space-y-4">

          <div className="aspect-[4/5] rounded-lg bg-muted" />

          <div className="flex gap-3">

            {[0, 1, 2].map(index => (
              <div
                key={index}
                className="size-20 rounded-md bg-muted"
              />
            ))}

          </div>

        </div>

        <div className="space-y-6">

          <div className="h-3 w-24 rounded bg-muted" />

          <div className="h-10 w-4/5 rounded bg-muted" />

          <div className="h-7 w-32 rounded bg-muted" />

          <div className="space-y-3">

            <div className="h-4 w-full rounded bg-muted" />

            <div className="h-4 w-5/6 rounded bg-muted" />

            <div className="h-4 w-3/4 rounded bg-muted" />

          </div>

          <div className="grid grid-cols-6 gap-2">

            {Array.from({ length: 6 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="h-12 rounded-md bg-muted"
                />
              )
            )}

          </div>

          <div className="h-12 w-36 rounded bg-muted" />

          <div className="h-14 w-full rounded bg-muted" />

        </div>

      </div>

      <span className="sr-only">
        Loading merchandise details.
      </span>

    </div>
  );
}
