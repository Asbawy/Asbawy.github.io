const SITE = "https://asbawy.com";

export function ShareLinks({ title, path }: { title: string; path: string }) {
  const url = encodeURIComponent(SITE + path);
  const links = [
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${url}`,
    },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
  ];

  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="mr-1 font-semibold">Share this on</p>
      {links.map(({ label, href }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="chip">
          {label}
        </a>
      ))}
    </div>
  );
}
