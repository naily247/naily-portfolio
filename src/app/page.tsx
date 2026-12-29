import { HeroAboutTransition } from '@/components/sections/hero-about-transition';
import { MoreToExperienceTransition } from '@/components/sections/more-to-experience-transition';
import { ExperienceToToolkitTransition } from '@/components/sections/experience-to-toolkit-transition';
import { WorkThemeTransition } from '@/components/sections/work-theme-transition';

import { PortfolioTelemetry } from '@/components/ui/portfolio-telemetry';
import { ResponsivePortfolio } from '@/components/layout/ResponsivePortfolio';

export default function HomePage() {
  return (
    <ResponsivePortfolio>
      <PortfolioTelemetry />

      <HeroAboutTransition />
      <WorkThemeTransition />
      <MoreToExperienceTransition />
      <ExperienceToToolkitTransition />
    </ResponsivePortfolio>
  );
}