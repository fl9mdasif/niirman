import Link from "next/link";

/**
 * The band at the top of every page below the homepage: breadcrumb, title, subtitle.
 * Left-aligned (unlike the homepage's centred `SectionHeading`) since it opens a whole page
 * rather than introducing one section of it.
 *
 * `hideTitle` keeps just the breadcrumb (smaller, less bottom padding) for pages that show
 * their own big heading further down — used by the project detail page's 9:16 layout, where
 * the name is the heading inside the two-column block instead, so there is still only one
 * `<h1>` on the page.
 */
export function PageHeader({
  title,
  subtitle,
  crumb,
  hideTitle = false,
}: {
  title: string;
  subtitle?: string;
  crumb: string;
  hideTitle?: boolean;
}) {
  return (
    <div className={hideTitle ? "pt-28 pb-6" : "pt-28 pb-12 md:pb-16"}>
      <div className="mx-auto max-w-7xl px-5 md:px-9">
        <nav aria-label="Breadcrumb" className="font-body flex items-center gap-2 text-sm text-cream/60">
          <Link href="/" className="transition-colors hover:text-cream">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-cream/85">{crumb}</span>
        </nav>

        {!hideTitle && (
          <>
            <div aria-hidden="true" className="mt-5 flex items-center gap-2">
              <span className="h-px w-10 bg-amber/70" />
              <span className="size-1.5 rounded-full bg-amber" />
            </div>
            <h1 className="font-display mt-3 text-[2rem] leading-tight text-balance text-cream sm:text-5xl md:text-[3.25rem]">
              {title}
            </h1>
            {subtitle && <p className="font-body mt-4 max-w-2xl text-base text-pretty text-cream/75 sm:text-lg">{subtitle}</p>}
          </>
        )}
      </div>
    </div>
  );
}
