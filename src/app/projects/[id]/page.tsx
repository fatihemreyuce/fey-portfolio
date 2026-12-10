import { notFound } from "next/navigation";
import { getProjectById, projects } from "@/data/projects";
import { ProjectDetail } from "./ProjectDetail";

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const project = getProjectById((await params).id);
  if (!project) return { title: "Proje Bulunamadı" };
  return { title: `${project.title} — Fatih Emre Yüce`, description: project.shortDesc };
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!getProjectById(id)) notFound();
  return <ProjectDetail id={id} />;
}
