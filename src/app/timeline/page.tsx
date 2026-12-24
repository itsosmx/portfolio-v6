import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getProjects } from "@/data/projects";
import { generateMetadata as generateSeoMetadata } from "@/lib/seo";
import GanttChart from "./_components/timeline-content";

export async function generateMetadata() {
  return generateSeoMetadata({
    title: "Project Timeline",
    description:
      "Explore the chronological journey of my projects, from initial development to launch and beyond.",
    url: "/projects/timeline",
    keywords: [
      "project timeline",
      "development history",
      "project chronology",
      "portfolio timeline",
    ],
  });
}

export default async function TimelinePage() {
  const projects = (await getProjects()) || [];

  const sortedProjects = [...projects].sort((a, b) => {
    const dateA = new Date(a.startedDevelopmentAt || a.developedAt).getTime();
    const dateB = new Date(b.startedDevelopmentAt || b.developedAt).getTime();
    return dateB - dateA;
  });

  return (
    <div className="min-h-screen relative">
      {/* Background Elements */}
      <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-1/4 right-1/4 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 pt-20 pb-12 relative z-10">
        {/* Back Navigation */}
        <div className="mb-8">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors duration-300 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-300" />
            Back to Projects
          </Link>
        </div>

        {/* Header */}
        <div className="text-center space-y-6 mb-16">
          <div className="inline-block px-4 py-2 bg-accent/20 rounded-full text-primary-foreground font-medium">
            Development Journey
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">
            Project Timeline
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            A chronological look at my projects, from the first line of code to
            launch and ongoing iterations.
          </p>
        </div>

        {/* Gantt Chart */}
        <GanttChart projects={sortedProjects} />
      </div>
    </div>
  );
}
