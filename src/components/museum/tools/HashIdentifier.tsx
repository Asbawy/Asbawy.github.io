import { useState } from "react";
import { CopyButton } from "./CopyButton";
import { HASH_SAMPLES, identifyHash } from "./hashes";
import { Samples, ToolSplit } from "./ToolSplit";

export function HashIdentifier() {
  const [hash, setHash] = useState(HASH_SAMPLES[0].hash);
  const matches = identifyHash(hash);

  return (
    <ToolSplit
      title="Hash identifier"
      input={
        <>
          <label className="grid gap-2 font-semibold">
            Your hash
            <textarea
              className="field resize-y [overflow-wrap:anywhere]"
              rows={5}
              value={hash}
              onChange={(e) => setHash(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <p className="mt-2 text-soft">{hash.trim().length} characters</p>
          <Samples
            samples={HASH_SAMPLES.map(({ name, hash: sample }) => ({ name, value: sample }))}
            onPick={setHash}
          />
        </>
      }
    >
      <h3 className="title-section">
        {matches.length === 0
          ? "I don't know this one"
          : matches.length === 1
            ? "It looks like"
            : "It could be"}
      </h3>
      {matches.length === 0 ? (
        <p className="mt-4 max-w-[48ch] text-soft">
          Check that you copied all of it. I look for marks such as $2a$ or $krb5tgs$, and for plain
          hex of a known length.
        </p>
      ) : (
        <ul className="mt-5 border-t border-line">
          {matches.map((m) => {
            const crack = `hashcat -m ${m.hashcat} hash.txt rockyou.txt`;
            return (
              <li key={m.name} className="border-b border-line py-5">
                <h4 className="title-card">{m.name}</h4>
                <p className="mt-1 text-soft">{m.note}</p>
                <div className="mt-3 grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1.5 font-mono text-[0.9375rem]">
                  {[crack, `john --format=${m.john} hash.txt`].map((line) => (
                    <div key={line} className="contents">
                      <code className="[overflow-wrap:anywhere]">{line}</code>
                      <CopyButton
                        text={line}
                        what={line.split(" ")[0]}
                        className="link font-sans text-[0.9375rem]"
                      />
                    </div>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </ToolSplit>
  );
}
