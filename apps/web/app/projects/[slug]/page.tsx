import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Layers, MapPin, Maximize } from "lucide-react";
import type { Project, ProjectStatus, ProjectType } from "@niirman/shared";
import { ConsultationCard } from "@/components/ConsultationCard";
import { Header } from "@/components/Header";
import { PageHeader } from "@/components/PageHeader";
import { Footer } from "@/components/home/Footer";
import { Gallery } from "@/components/ui/Gallery";
import { formatNumber } from "@/lib/localized";
import { getProjectBySlug, getProjects } from "@/lib/api";

const statusLabels: Record<ProjectStatus, string> = { completed: "Completed", ongoing: "Ongoing", upcoming: "Upcoming" };
const typeLabels: Record<ProjectType, string> = {
  residential: "Residential",
  commercial: "Commercial",
  religious: "Religious",
  interior: "Interior",
};
const fact = "flex items-center gap-1.5 text-sm text-cream/75";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return {};
  return {
    title: `${project.name} | Niirman Projects`,
    description: project.description.replace(/<[^>]+>/g, "").slice(0, 160),
    alternates: { canonical: `/projects/${slug}` },
  };
}

/** Status badge + location/size/type facts + the rich-text write-up. Shared by both layouts below. */
function ProjectFacts({ project, heading }: { project: Project; heading: boolean }) {
  return (
    <>
      {/* Only the 9:16 layout needs this: PageHeader's own <h1> covers the 16:9 case. */}
      {heading && (
        <h1 className="font-display text-3xl leading-tight text-balance text-cream sm:text-4xl">{project.name}</h1>
      )}

      <span className="mt-4 inline-block rounded-full bg-glass px-3 py-1 text-xs font-semibold text-amber">
        {statusLabels[project.status]}
      </span>

      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        <li className={fact}>
          <MapPin aria-hidden="true" className="size-4 text-amber" strokeWidth={1.5} />
          {project.location}
        </li>
        {project.landKatha !== null && (
          <li className={fact}>
            <Maximize aria-hidden="true" className="size-4 text-amber/80" strokeWidth={1.5} />
            {formatNumber(project.landKatha)} katha
          </li>
        )}
        {project.floors !== null && (
          <li className={fact}>
            <Layers aria-hidden="true" className="size-4 text-amber/80" strokeWidth={1.5} />
            {formatNumber(project.floors)} floors
          </li>
        )}
        <li className={fact}>{typeLabels[project.type]}</li>
      </ul>

      <div
        className="font-body prose-sm mt-6 max-w-2xl text-cream/80 [&_a]:text-amber [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
        // Sanitized in apps/web/lib/catalog.ts, before this ever reaches the page.
        dangerouslySetInnerHTML={{ __html: project.description }}
      />
    </>
  );
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const tall = project.imageAspect === "9:16";

  return (
    <>
      <Header />
      <main>
        {/* 16:9 keeps the usual big page title; 9:16 shows the name inside the column instead. */}
        <PageHeader crumb={project.name} title={project.name} hideTitle={tall} />

        <div className="mx-auto max-w-5xl px-5 pb-16 md:px-9 md:pb-24">
          <Link
            href="/projects"
            className="font-body mb-8 flex min-h-11 w-fit items-center gap-2 text-sm text-amber hover:text-amber/80"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            All projects
          </Link>

          {tall ? (
            // A tall photo: its own column, with the name and facts beside it. On lg screens the
            // whole block fits inside one viewport height, so there is nothing to scroll past to
            // see it all; on smaller screens it stacks and scrolls normally.
            <div className="grid gap-8 lg:h-[calc(100vh-15rem)] lg:min-h-[32rem] lg:grid-cols-2 lg:gap-10">
              <div className="relative aspect-9/16 overflow-hidden rounded-3xl bg-shade lg:aspect-auto lg:h-full">
                <Image
                  src={project.image.src}
                  alt={project.image.alt}
                  fill
                  unoptimized={project.image.src.endsWith(".svg")}
                  sizes="(max-width: 1024px) 100vw, 40rem"
                  // On phones this box is a fixed 9:16, but the real photo rarely matches that
                  // exactly — object-cover was cropping the sides. Contain shows the whole photo,
                  // letterboxed on bg-shade; from lg the box already follows the photo's own
                  // height, so cover is safe there and fills the column without empty bars.
                  className="object-contain lg:object-cover"
                  priority
                />
              </div>
              <div className="lg:overflow-y-auto lg:pr-1">
                <ProjectFacts project={project} heading />
              </div>
            </div>
          ) : (
            // A wide photo: a full-width banner, facts below it.
            <>
              <div className="relative aspect-video overflow-hidden rounded-3xl bg-shade">
                <Image
                  src={project.image.src}
                  alt={project.image.alt}
                  fill
                  unoptimized={project.image.src.endsWith(".svg")}
                  sizes="(max-width: 1024px) 100vw, 64rem"
                  className="object-cover"
                  priority
                />
              </div>
              <div className="mt-6">
                <ProjectFacts project={project} heading={false} />
              </div>
            </>
          )}

          {project.gallery.length > 0 && (
            <div className="mt-10">
              <h2 className="font-display text-xl text-cream">Gallery</h2>
              <div className="mt-4">
                <Gallery images={project.gallery} />
              </div>
            </div>
          )}

          <div className="mt-14 max-w-md">
            <h2 className="font-display text-xl text-cream">Have a similar project in mind?</h2>
            <div className="mt-4">
              <ConsultationCard />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
