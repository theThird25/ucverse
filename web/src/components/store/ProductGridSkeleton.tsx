
interface Props {
  count?: number;
}

export default function ProductGridSkeleton({
  count = 8,
}: Props) {
  return (
    <div
      role="status"
      aria-label="Loading products"
      className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: count }).map(
        (_, index) => (
          <div
            key={index}
            className="animate-pulse space-y-3"
          >
            <div className="aspect-[4/5] rounded-lg bg-muted" />

            <div className="h-4 w-3/4 rounded bg-muted" />

            <div className="h-3 w-1/3 rounded bg-muted" />
          </div>
        )
      )}

      <span className="sr-only">
        Loading merchandise.
      </span>
    </div>
  );
}
