import { site } from "@/data/site";
import { ContentArchive, type ArchivePageProps } from "@/components/ContentArchive";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectResultsGrid } from "@/components/ProjectResultsGrid";
import { getAllProjects } from "@/lib/content";

export const metadata = {
  title: "Projects",
  description: site.projects
};

export default async function ProjectsPage({ searchParams }: ArchivePageProps) {
  return (
    <ContentArchive
      variant="project"
      description={site.projects}
      items={getAllProjects()} perPage={4} filters={await searchParams}
    >
      {({ items, filterKey, sortOrder }) => (
        <ProjectResultsGrid filterKey={filterKey}>
          {items.map(project => (
            <ProjectCard key={project.slug} project={project} sortOrder={sortOrder} />
          ))}
        </ProjectResultsGrid>
      )}
    </ContentArchive>
  );
}
