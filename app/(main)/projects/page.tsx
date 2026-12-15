"use client";

import { useApi } from "@/app/api";

export default function ProjectsPage() {
  const getProjectsResponse = useApi(async api => api.projects.getProjects(), null, []);
  const projectNames = getProjectsResponse?.data.projects.map(project => (<li key={project.id}>{project.name}</li>));
  return (
    <main>
      <p>{getProjectsResponse?.data.projects.length} projets:</p>
      <ul>{projectNames}</ul>
    </main>
  );
}
