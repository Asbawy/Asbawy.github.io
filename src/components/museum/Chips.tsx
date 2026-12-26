/** A row of filter buttons. The chosen one is filled in. */
export function Chips<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  /** What the row filters, for screen readers. */
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="chip"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
