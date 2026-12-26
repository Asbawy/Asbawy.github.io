/** The eye logo. It is cut out of a disc, so it takes the text colour of whatever it sits on. */
export function EyeOfRa({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block bg-current ${className}`}
      style={{ mask: "url(/eye-of-ra.png) center / contain no-repeat" }}
    />
  );
}
