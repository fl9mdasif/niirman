import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Layers, MapPin, Maximize } from "lucide-react";
import type { Project } from "@niirman/shared";
import { formatNumber, pick } from "@/lib/localized";

const fact = "flex items-center gap-1.5 text-xs text-cream/75";

/** One project, as a tall image card with its name and location over a dark gradient (agent.md §6.5). */
export function ProjectCard({ project }: { project: Project }) {
  const t = useTranslations("Projects");
  const locale = useLocale();

  return (
    <a
      href={`#project-${project.slug}`}
      className="group relative flex aspect-4/5 flex-col justify-end overflow-hidden rounded-3xl border border-cream/10 transition duration-200 ease-out hover:border-amber/50 motion-safe:hover:-translate-y-1"
    >
      <Image
        src={project.image.src}
        alt={pick(project.image.alt, locale)}
        fill
        unoptimized={project.image.src.endsWith(".svg")}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover transition-transform duration-300 ease-out motion-safe:group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-shade via-shade/55 to-transparent transition-opacity duration-200 group-hover:from-shade group-hover:via-shade/70"
      />

      <span className="absolute top-4 left-4 rounded-full bg-ink/85 px-3 py-1 text-xs font-semibold text-amber backdrop-blur-sm">
        {t(`status.${project.status}`)}
      </span>

      <div className="relative space-y-2 p-5">
        <h3 className="font-display text-2xl leading-snug text-cream">{pick(project.name, locale)}</h3>
        <p className={fact}>
          <MapPin aria-hidden="true" className="size-3.5 text-amber" strokeWidth={1.5} />
          {pick(project.location, locale)}
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
          {project.landKatha !== null && (
            <li className={fact}>
              <Maximize aria-hidden="true" className="size-3.5 text-amber/80" strokeWidth={1.5} />
              {t("katha", { count: formatNumber(project.landKatha, locale) })}
            </li>
          )}
          {project.floors !== null && (
            <li className={fact}>
              <Layers aria-hidden="true" className="size-3.5 text-amber/80" strokeWidth={1.5} />
              {t("floors", { count: formatNumber(project.floors, locale) })}
            </li>
          )}
          <li className={fact}>{t(`type.${project.type}`)}</li>
        </ul>
        <span className="font-body flex items-center gap-1.5 pt-1 text-sm font-medium text-amber transition-transform duration-200 motion-safe:translate-y-1 motion-safe:opacity-0 motion-safe:group-hover:translate-y-0 motion-safe:group-hover:opacity-100 motion-safe:group-focus-visible:translate-y-0 motion-safe:group-focus-visible:opacity-100">
          {t("viewProject")}
          <ArrowRight aria-hidden="true" className="size-4" />
        </span>
      </div>
    </a>
  );
}
