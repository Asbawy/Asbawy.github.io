import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Chips } from "@/components/museum/Chips";
import { SiteLayout } from "@/components/museum/SiteLayout";
import { SceneWall } from "@/components/museum/Wall";
import { Encoder } from "@/components/museum/tools/Encoder";
import { GithubTools } from "@/components/museum/tools/GithubTools";
import { HashIdentifier } from "@/components/museum/tools/HashIdentifier";
import { ReverseShells } from "@/components/museum/tools/ReverseShells";
import { Subnets } from "@/components/museum/tools/Subnets";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/tools")({
  head: () =>
    pageHead({
      title: "Offensive Security Tools - Asbawy",
      description:
        "Free pentest tools that run only in your browser: reverse shell generator, hash identifier, subnet calculator and encoder. Nothing you type is sent away.",
      path: "/tools",
    }),
  component: ToolsPage,
});

const TOOLS = [
  { value: "shells", label: "Reverse shells", Tool: ReverseShells },
  { value: "hashes", label: "Hash identifier", Tool: HashIdentifier },
  { value: "subnets", label: "Subnets", Tool: Subnets },
  { value: "encode", label: "Encode and JWT", Tool: Encoder },
  { value: "github", label: "My GitHub tools", Tool: GithubTools },
];

function ToolsPage() {
  const [chosen, setChosen] = useState(TOOLS[0].value);

  return (
    <SiteLayout tone="dark">
      <SceneWall paint="green" scene="laptop">
        <h1 className="title-page">Tools</h1>
        <p className="mt-4 max-w-[29rem] text-lg leading-snug">
          Small helpers for a test. They run in your browser and send nothing anywhere.
        </p>
      </SceneWall>
      <div className="room pt-10 md:pt-12">
        <Chips label="Tool" options={TOOLS} value={chosen} onChange={setChosen} />
        {/* Hidden, not removed, so what you typed is still there when you come back. */}
        {TOOLS.map(({ value, Tool }) => (
          <div key={value} hidden={value !== chosen} className="mt-12">
            <Tool />
          </div>
        ))}
      </div>
    </SiteLayout>
  );
}
