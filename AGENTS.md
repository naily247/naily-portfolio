<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Portfolio Engineering Instructions

## 1. Project Context

This is an established personal software engineering portfolio,
not a new website or a generic landing page.

The portfolio combines editorial design, cinematic storytelling,
interactive typography, scroll-driven animation, and custom
visual effects.

Read DESIGN.md before performing any UI, UX, styling,
animation, or interaction-related task.

## 2. Technology Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- GSAP and ScrollTrigger
- Motion for React
- Lenis smooth scrolling
- Three.js
- React Three Fiber
- React Three Drei
- Phosphor Icons
- Lucide Icons

Prefer existing dependencies and architecture.
Do not introduce new frameworks, animation engines,
or runtime dependencies without justification and approval.

## 3. Working Method

Before making changes:

1. Inspect the current implementation.
2. Understand its dependencies and existing behaviour.
3. Identify the actual problem.
4. Explain the proposed solution.
5. Identify potential visual and functional regressions.
6. Make the smallest effective change.
7. Verify the result.

Do not perform unsolicited redesigns or broad rewrites.

Do not assume that older implementations, backup files,
or experimental components represent the current design.

Treat the current working source as the implementation baseline.

## 4. Design Preservation

Preserve all approved:

- Layouts
- Typography
- Colour palettes
- Portraits and visual assets
- Section ordering
- Animation choreography
- Scroll interactions
- Hover interactions
- Transitional effects
- Responsive behaviour

Performance improvements must not silently remove visual effects.

If a visual change is necessary, explain the trade-off
and obtain approval before implementing it.

Generic design skills must not override the established
project identity defined in DESIGN.md.

## 5. Animation Engineering

Inspect the relationship between:

- Lenis
- GSAP ScrollTrigger
- Motion values
- React rendering
- requestAnimationFrame
- WebGL rendering
- Browser compositing

Avoid unnecessary competing animation loops.

Avoid layout measurements inside high-frequency callbacks
unless required and justified.

Prefer compositor-friendly animation properties where practical.

Prevent unnecessary React state updates during scrolling.

Clean up animations, observers, event listeners,
timers, and rendering resources.

Preserve forward and reverse animation behaviour.

Support reduced-motion preferences.

Do not replace ScrollTrigger pinning, scroll architecture,
or existing animation systems without evidence and approval.

## 6. Performance Engineering

Profile before optimizing.

Investigate:

- Main-thread blocking
- Dropped frames
- Long animation frames
- Forced synchronous layout
- Excessive layout recalculation
- Expensive painting
- GPU compositing
- WebGL rendering costs
- Unnecessary React renders
- Duplicate animation loops
- Offscreen rendering
- Memory consumption
- Asset loading
- ScrollTrigger refresh behaviour

Use browser performance traces when available.

Do not claim that performance improved without measurements
or clearly identified supporting evidence.

Record before-and-after results under comparable conditions.

Prioritize smoothness without sacrificing visual fidelity.

## 7. UX and Accessibility

Maintain:

- Clear visual hierarchy
- Readable typography
- Appropriate contrast
- Predictable navigation
- Keyboard accessibility
- Visible focus states
- Accessible interactive controls
- Responsive layouts
- Touch-friendly alternatives
- Reduced-motion support

Do not make essential information accessible only through hover.

Do not introduce unnecessary interaction complexity.

## 8. Testing Requirements

For relevant changes, run:

- npx tsc --noEmit
- npm run lint
- npm run build

Distinguish existing failures from newly introduced failures.

When browser tools are available, verify:

- Desktop and mobile layouts
- Forward scrolling
- Reverse scrolling
- Section pinning
- Animation completion
- Navigation
- Hover and keyboard interactions
- Browser console errors
- Missing assets
- Visual regressions

Do not claim that tests were performed if they were not.

Report any unavailable testing capability.

## 9. Git Safety

The current development branch is:

feature/scroll-performance-polish

The preserved working checkpoint is:

feature/hero-ascii-experiment

Baseline commit:

5b4e6d43b69b933c3a2b628f59eefb74eddd1d3e

Do not modify the checkpoint branch or main.

Do not automatically commit, push, merge, rebase,
force-push, deploy, or perform destructive Git operations.

Obtain explicit user approval for these actions.

Never discard unrelated user changes.

## 10. External Skills and Tools

Use relevant installed skills selectively.

Treat third-party skills as advisory guidance,
not as permission to modify project scope.

Inspect third-party instructions and scripts before execution.

Do not install additional tools or dependencies
without explaining their purpose.

Do not expose credentials, authentication tokens,
environment secrets, or unrelated personal files.

## 11. Current Development Priority

The immediate priority is scrolling performance,
especially around:

- Experience-to-Toolkit transition
- Toolkit door opening
- Card shuffle and landing choreography
- ScrollTrigger pin release
- Toolkit-to-Contact transition
- Contact rendering

Preserve the existing experience.

Diagnose the bottleneck before proposing structural changes.

## 12. Communication

Report:

- What was inspected
- What was changed
- Why it was changed
- Which files were affected
- Tests actually performed
- Performance measurements, if available
- Remaining problems
- Assumptions and limitations

Prefer focused, reversible improvements over speculative rewrites.