export type Project = {
  slug: string;
  title: string;
  eyebrow: string;
  summary: string;
  status:
    | 'In development'
    | 'Completed'
    | 'Maintained'
    | 'Details coming soon';
  year: string;
  role: string;
  technologies: string[];
  highlights: string[];
  problem: string;
  approach: string;
  outcome: string;
  repository?: string;
  liveUrl?: string;
  image?: string;
  placeholder?: boolean;
};

/* ============================================================
   FEATURED PROJECT SELECTION
   ============================================================ */

export const featuredProjectSlugs = [
  'eventure',
  'half-light',
  'health-platform',
  'library-hub',
] as const;

/* ============================================================
   PROJECT DATA
   ============================================================ */

export const projects: Project[] = [

  /* ==========================================================
     EVENTURE
     ========================================================== */

  {
    slug: 'eventure',

    title: 'Eventure',

    eyebrow: 'Event planning and vendor coordination platform',

    summary:
      'A full-stack platform designed to bring event planning, vendor coordination, quotations, bookings, and administrative operations into one connected system.',

    status: 'In development',

    year: '2026',

    role:
      'Product design, software architecture, and full-stack development',

    technologies: [
      'React',
      'TypeScript',
      'Node.js',
      'Express',
      'PostgreSQL',
      'Prisma',
    ],

    highlights: [
      'Structured customer, vendor, and administrator workflows around distinct roles',
      'Designed connected quotation, booking, payment, complaint, and planning modules',
      'Defined business rules, access permissions, validation requirements, and exception handling',
    ],

    problem:
      'Event planning involves multiple participants, decisions, and transactions that can become difficult to coordinate across disconnected tools and communication channels.',

    approach:
      'I am developing Eventure around clearly defined business domains, separating responsibilities by role and organising related workflows into maintainable modules. The architecture accounts for validation, permissions, and business rules as the system develops.',

    outcome:
      'The project is an ongoing effort to translate a complex product requirement into a structured full-stack application with coordinated workflows.',

    repository:
      'https://github.com/naily247/event-planning-platform',
  },

  /* ==========================================================
     EATME
     ========================================================== */

  {
    slug: 'eatme',

    title: 'EatMe',

    eyebrow: 'Food donation and distribution mobile application',

    summary:
      'A collaborative mobile application connecting food donation, recipient coordination, delivery, and platform administration through role-based workflows.',

    status: 'Completed',

    year: '2026',

    role: 'Admin module development',

    technologies: [
      'React Native',
      'TypeScript',
      'Node.js',
    ],

    highlights: [
      'Developed administrative user-management and recipient-approval workflows',
      'Implemented coordinator and driver account-management functionality',
      'Contributed administrative reporting and platform-management features',
    ],

    problem:
      'Food donation and distribution involve several participants with different responsibilities, requiring clear coordination between donors, recipients, delivery personnel, and administrators.',

    approach:
      'The team separated application functionality according to participant responsibilities. My contribution focused on the Admin module, including user management, recipient approvals, coordinator and driver accounts, and administrative operations.',

    outcome:
      'The completed Admin module provides administrative workflows within the wider collaborative food-sharing application.',

    repository:
      'https://github.com/ViduraMC/EatMe',
  },

  /* ==========================================================
     LIBRARY HUB
     ========================================================== */

  {
    slug: 'library-hub',

    title: 'Library Hub',

    eyebrow: 'School library management and reporting system',

    summary:
      'A full-stack library management platform supporting book management, borrowing, reservations, fines, e-books, user access, and administrative reporting.',

    status: 'Completed',

    year: '2026',

    role: 'Full-stack Report Management module development',

    technologies: [
      'React',
      'Vite',
      'Tailwind CSS',
      'Node.js',
      'Express',
      'MongoDB',
      'Mongoose',
    ],

    highlights: [
      'Implemented report generation, viewing, updating, and finalisation across the full stack',
      'Developed CSV export for administrative reporting',
      'Implemented report archiving, restoration, and permanent deletion workflows',
    ],

    problem:
      'Library administrators need to generate, organise, maintain, and export reports covering different aspects of library operations.',

    approach:
      'I implemented the Report Management module around a report lifecycle. Alongside creation and editing, the module distinguishes finalisation, archiving, restoration, and permanent deletion as separate operations.',

    outcome:
      'Administrators can generate, manage, finalise, export, archive, and restore reports within the completed library management system.',

    repository:
      'https://github.com/ViduraMC/LibraryHub',
  },

  /* ==========================================================
     HALF LIGHT
     ========================================================== */

  {
    slug: 'half-light',

    title: 'Half Light',

    eyebrow: 'Hospitality and guest services platform',

    summary:
      'A full-stack hospitality platform designed to bring accommodation discovery, dining, facilities, event inquiries, and guest services into a cohesive digital experience.',

    status: 'In development',

    year: '2026',

    role:
      'UI/UX design, frontend development, and backend development',

    technologies: [
      'React',
      'Vite',
      'JavaScript',
      'Node.js',
      'Express',
      'MongoDB',
      'Mongoose',
    ],

    highlights: [
      'Designed responsive guest-facing interfaces with a distinctive hospitality identity',
      'Structured accommodation, dining, facilities, and event discovery workflows',
      'Developing backend services for bookings, reservations, authentication, and guest inquiries',
    ],

    problem:
      'Hotel guests need a connected digital experience to explore accommodation, dining, facilities, and events without navigating fragmented information and services.',

    approach:
      'I organised the application around guest journeys, giving each hospitality service a dedicated interface while maintaining consistent navigation and visual design. Backend development extends these experiences into connected application workflows.',

    outcome:
      'The project currently combines an established guest-facing frontend with ongoing backend development for hospitality services.',

    repository:
      'https://github.com/naily247/half-light-hotel',

    image:
      '/images/projects/half-light/half-light-showcase.png',
  },

  /* ==========================================================
     HEALTH PLATFORM
     ========================================================== */

  {
    slug: 'health-platform',

    title: 'Health Platform',

    eyebrow: 'Healthcare and telemedicine microservices platform',

    summary:
      'A collaborative healthcare platform organised into independent services for appointments, consultations, payments, notifications, patient management, and related healthcare workflows.',

    status: 'Completed',

    year: '2026',

    role: 'Payment and Notification service development',

    technologies: [
      'NestJS',
      'TypeScript',
      'PostgreSQL',
      'TypeORM',
      'RabbitMQ',
      'Docker',
      'Kubernetes',
    ],

    highlights: [
      'Contributed to the development of the Payment Service within a microservices architecture',
      'Contributed to the Notification Service for platform communications',
      'Worked with asynchronous communication using RabbitMQ within the distributed system',
    ],

    problem:
      'Healthcare applications involve several independent workflows that must operate together while maintaining clear responsibilities between different services.',

    approach:
      'The collaborative platform uses independently structured microservices and an API gateway. My assigned responsibilities covered the Payment and Notification services, while the AI Symptom Checker was a shared team responsibility.',

    outcome:
      'The completed project provided practical experience in developing backend services within a collaborative, service-oriented application and working with asynchronous communication.',

    repository:
      'https://github.com/HarithaCabraal/HealthPlatform',
  },

  /* ==========================================================
     TRENDIFY
     ========================================================== */

  {
    slug: 'trendify',

    title: 'Trendify',

    eyebrow: 'Native Android shopping application',

    summary:
      'A Kotlin-based clothing-store application covering product discovery, favourites, cart management, checkout, and profile interactions.',

    status: 'Completed',

    year: '2025',

    role: 'Native Android application development',

    technologies: [
      'Kotlin',
      'Android SDK',
      'XML',
      'Material Design',
      'Gradle',
    ],

    highlights: [
      'Implemented multi-screen navigation using Android Activities and intents',
      'Developed favourites, product search, cart quantity handling, and subtotal calculations',
      'Implemented checkout validation, profile settings, and logout navigation',
    ],

    problem:
      'A mobile shopping application requires connected navigation, consistent product information, reliable cart behaviour, and clear user interactions.',

    approach:
      'I developed the application using Kotlin and XML layouts within the Android View system. The screens were connected through intent-based navigation, with dedicated interaction logic for shopping, checkout, and account workflows.',

    outcome:
      'The completed application supports a connected mobile shopping flow and was built, run, and manually tested using an Android emulator.',

    repository:
      'https://github.com/naily247/Trendify-Android-Clothing-Store',
  },

  /* ==========================================================
     CARECONNECT
     ========================================================== */

  {
    slug: 'careconnect',

    title: 'CareConnect',

    eyebrow: 'Customer support and administration system',

    summary:
      'A web-based customer care system supporting customer accounts, support tickets, responses, feedback, and administrative operations.',

    status: 'Completed',

    year: '2025',

    role: 'Admin and Agent account management development',

    technologies: [
      'Java',
      'Java Servlets',
      'JSP',
      'JDBC',
      'MySQL',
      'HTML',
      'CSS',
      'JavaScript',
    ],

    highlights: [
      'Implemented administrator and agent account-management workflows',
      'Developed record creation, viewing, searching, updating, and deletion functionality',
      'Added role selection, form validation, password validation, and deletion confirmation',
    ],

    problem:
      'Customer support systems require structured account management and defined administrative responsibilities for the people managing support operations.',

    approach:
      'My responsibility within this university group project was the Admin Management module. I followed the existing Model, Service, Servlet, and JSP structure, using JDBC and MySQL for data persistence.',

    outcome:
      'The completed module supports administrator and agent account management within the wider customer care system.',

    repository:
      'https://github.com/naily247/CareConnect-Online-Customer-Care-System',
  },
];

/* ============================================================
   PROJECT HELPERS
   ============================================================ */

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function isFeaturedProject(slug: string) {
  return featuredProjectSlugs.some(
    (featuredSlug) => featuredSlug === slug,
  );
}

export const featuredProjects: Project[] =
  featuredProjectSlugs
    .map(getProject)
    .filter(
      (project): project is Project =>
        project !== undefined
    );

export const additionalProjects: Project[] =
  projects.filter(
    (project) => !isFeaturedProject(project.slug)
  );

const engineeringFocus: Partial<Record<string, string>> = {
  eventure:
    'I am separating customer, vendor and administrative workflows so each role has clearly defined permissions and business rules.',

  'half-light':
    'Each guest service has its own interface, with shared navigation and styling. Booking and reservation services are in development.',

  'health-platform':
    'My contribution focused on Payment and Notification services within a distributed architecture using RabbitMQ for asynchronous communication.',

  'library-hub':
    'I separated report archiving and restoration from permanent deletion, allowing archived records to be recovered.',
};

export function getEngineeringFocus(slug: string) {
  return engineeringFocus[slug];
}