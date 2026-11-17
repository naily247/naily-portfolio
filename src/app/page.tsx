
import { HeroAboutTransition } from '@/components/sections/hero-about-transition';
import { MoreProjects } from '@/components/sections/more-projects';
import { MoreToExperienceTransition } from '@/components/sections/more-to-experience-transition';
import { ExperienceToToolkitTransition } from '@/components/sections/experience-to-toolkit-transition';
import { WorkThemeTransition } from '@/components/sections/work-theme-transition';

import { CommandMenu } from '@/components/ui/command-menu';
import { PortfolioTelemetry } from '@/components/ui/portfolio-telemetry';

export default function HomePage() {
  return (
    <>
      <PortfolioTelemetry />
      <CommandMenu />

      <HeroAboutTransition />
      <WorkThemeTransition />
      <MoreProjects />
      <MoreToExperienceTransition />
      <ExperienceToToolkitTransition />
    </>
  );
}
