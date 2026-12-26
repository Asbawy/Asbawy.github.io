import { CopyButton } from "./CopyButton";

/** Ruled rows of answers: a name, the value in the code font, and a way to copy it. */
export function Results({ rows }: { rows: { name: string; value: string }[] }) {
  return (
    <dl className="border-t border-line">
      {rows.map(({ name, value }) => (
        <div
          key={name}
          className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-b border-line py-4"
        >
          <dt className="font-semibold">{name}</dt>
          <dd className="row-start-1 col-start-2">
            <CopyButton text={value} what={name} />
          </dd>
          <dd className="col-span-2 max-h-40 overflow-y-auto whitespace-pre-wrap font-mono text-[0.9375rem] [overflow-wrap:anywhere]">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
