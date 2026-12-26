import { Link } from "@tanstack/react-router";
import { openSearch } from "@/lib/open-search";
import { SiteLayout } from "./SiteLayout";
import { SceneWall } from "./Wall";

const LINK = "font-semibold underline underline-offset-4 decoration-1 hover:decoration-2";

/** An empty pedestal, for addresses that lead nowhere. */
export function MissingPage() {
  return (
    <SiteLayout tone="dark" flush>
      <SceneWall paint="red" scene="empty">
        <h1 className="title-page max-w-[12ch]">Someone stole this page</h1>
        <p className="mt-4 max-w-[34ch] text-xl">
          Or the address is wrong, or I moved it. That happens more often.
        </p>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-lg">
          <li>
            <Link to="/" className={LINK}>
              Go home
            </Link>
          </li>
          <li>
            <button type="button" onClick={() => openSearch()} className={LINK}>
              Search the blog
            </button>
          </li>
          <li>
            <Link to="/writeups" className={LINK}>
              See the writeups
            </Link>
          </li>
        </ul>
      </SceneWall>
    </SiteLayout>
  );
}
