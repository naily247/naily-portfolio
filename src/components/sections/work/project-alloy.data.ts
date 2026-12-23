import type { Project } from "@/data/projects";

export type ProjectAlloy =
  | "champagne"
  | "copper"
  | "titanium"
  | "rose";

type ProjectPresentation = {
  code: string;
  image: string;
  alloy: ProjectAlloy;
};

const PROJECT_PRESENTATIONS: Record<
  string,
  ProjectPresentation
> = {
  eventure: {
    code: "EV",
    image: "/images/projects/eventure/eventure-showcase.png",
    alloy: "rose",
  },

  eatme: {
    code: "EM",
    image: "/images/projects/eatme/eatme-showcase.png",
    alloy: "copper",
  },

  "library-hub": {
    code: "LH",
    image: "/images/projects/library-hub/library-hub-showcase.png",
    alloy: "champagne",
  },

  "half-light": {
    code: "HL",
    image: "/images/projects/half-light/half-light-showcase.png",
    alloy: "champagne",
  },

  "health-platform": {
    code: "HP",
    image: "/images/projects/health-platform/health-platform-showcase.png",
    alloy: "titanium",
  },

  trendify: {
    code: "TR",
    image: "/images/projects/trendify/trendify-showcase.png",
    alloy: "titanium",
  },

  careconnect: {
    code: "CC",
    image: "/images/projects/careconnect/careconnect-showcase.png",
    alloy: "copper",
  },
};

export const ALLOY_ACCENTS: Record<ProjectAlloy, string> = {
  champagne: "#E7D2B2",
  copper: "#C38A60",
  titanium: "#A7ADB5",
  rose: "#D1A3AD",
};

export function getProjectPresentation(
  project: Project
): ProjectPresentation {
  return (
    PROJECT_PRESENTATIONS[project.slug] ?? {
      code: project.title.slice(0, 2).toUpperCase(),
      image: project.image ?? "",
      alloy: "champagne",
    }
  );
}

export function getProjectAlloy(
  project: Project
): ProjectAlloy {
  return getProjectPresentation(project).alloy;
}

export function getProjectAccent(
  project: Project
): string {
  return ALLOY_ACCENTS[getProjectAlloy(project)];
}