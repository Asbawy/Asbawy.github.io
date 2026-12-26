/**
 * Says how many articles match words that came in the address, for example from a tag on the
 * stats page, and offers a way out. Says so too when a filter leaves nothing.
 */
export function FilterNote({
  count,
  words,
  isTag = false,
  onClear,
}: {
  count: number;
  words?: string;
  isTag?: boolean;
  onClear: () => void;
}) {
  if (!words && count > 0) return null;
  const found = `${count === 0 ? "Nothing" : count === 1 ? "1 article" : `${count} articles`}`;
  return (
    <p role="status" className="mt-8">
      {found} {words ? `${isTag ? "tagged" : "with"} “${words}”` : "matches these filters"}.{" "}
      <button type="button" onClick={onClear} className="link">
        Show everything
      </button>
    </p>
  );
}
