export const navItems = [
  { label: 'Work', href: '#works' },
  { label: 'About', href: '#about' },
];

/** The five disciplines the practice is positioned on, in the order they read
 *  in the hero. */
export const disciplines = [
  'Creative Technology',
  'Product Development',
  'Digital Design',
  '3D Visualization',
  'Motion Design',
];

/* ── Project status ──────────────────────────────────────────────────────────
   Every project says what it is: something running in the world, a finished
   client delivery, work in progress, or a concept. The label is shown wherever
   the project is — never implied. */
export type ProjectStatus = 'live' | 'completed' | 'in-development' | 'concept';

export const statusLabel: Record<ProjectStatus, string> = {
  live: 'Live',
  completed: 'Completed',
  'in-development': 'In development',
  concept: 'Concept',
};

export type Work = {
  slug: string;
  title: string;
  category: string;
  year: string;
  description: string;
  tools: string[];
  image: string;
  status: ProjectStatus;
  /** What the status rests on, in a few words. */
  statusNote: string;
  disciplines: string[];
  /** Shown on its own above Selected Works rather than inside the gallery. */
  featured?: boolean;
  /** Where the project's page lives when it is not `/works/[slug]`. */
  href?: string;
};

export const works: Work[] = [
  {
    slug: 'rakshield',
    title: 'RakShield',
    category: 'Computer Vision + Full-Stack Development',
    year: '2026',
    description:
      'A self-hosted security system that makes ordinary CCTV cameras pay attention. It watches the zones you draw, knows each parking bay and the gate, recognises the people who belong, and sends an alert only when something matters. Everything runs on one machine in the building.',
    tools: ['Python', 'YOLOv8', 'React'],
    image: '/works/rakshield/view-gate.jpg',
    status: 'in-development',
    statusNote: 'Running at one building, on six cameras',
    disciplines: ['Product', 'Code'],
  },
  {
    slug: 'kadhambas',
    title: 'Kadhamba’s Kitchen',
    category: 'Product Design + Full-Stack Development',
    year: '2026',
    description:
      'A restaurant ordering platform for two brands that share one dining room. Guests scan a code at the table and order from both kitchens in one cart; staff run the floor, the kitchen and the bill from the same live system.',
    tools: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL'],
    image: '/projects/kadhambas/kadhambas-film-poster.jpg',
    status: 'live',
    statusNote: 'In service since November 2026',
    disciplines: ['Product', 'Code', 'Motion'],
    featured: true,
    href: '/projects/kadhambas',
  },
  {
    slug: 'smart-home',
    title: 'Smart Home Digital Twin',
    category: 'Interactive 3D + Home Automation',
    year: '2026',
    description:
      'A live 3D twin of my own bedroom, rebuilt from a LiDAR scan. It mirrors the room through Home Assistant: the wall light, the projector, the AC and the daylight. Tap a colour on the twin and the real light changes.',
    tools: ['React Three Fiber', 'three.js', 'Home Assistant'],
    image: '/works/smart-home/light-warm.jpg',
    status: 'in-development',
    statusNote: 'Personal project, one room so far',
    disciplines: ['3D', 'Code'],
  },
  {
    slug: 'event-3d',
    title: 'Event Venues in 3D',
    category: 'Interactive 3D + Event Design',
    year: '2026',
    description:
      'Four event and exhibition spaces modelled to scale and opened from a link: a cradle ceremony lawn, a 1,500-seat PVC event shed, the NAREDCO property show and a Kids’ Fair proposal. Clients orbit, walk through and check the plan before anything is built.',
    tools: ['React Three Fiber', 'three.js', 'Blender'],
    image: '/works/event-3d/cradle-evening.jpg',
    status: 'in-development',
    statusNote: 'Client presentations and one proposal',
    disciplines: ['3D', 'Code'],
  },
  {
    slug: 'crave-theory',
    title: 'Crave Theory',
    category: 'Brand Identity + Web Experience',
    year: '2026',
    description:
      'Complete brand identity and website design for a new cafe concept launching in Canada. Delivered a scalable visual system covering print, packaging, signage, and web.',
    tools: ['Illustrator', 'Photoshop', 'WordPress'],
    image: '/works/crave-theory/crave-theory-logo.png',
    status: 'completed',
    statusNote: 'Client project, delivered',
    disciplines: ['Brand', 'Web'],
  },
  {
    slug: 'nashta-tiffins',
    title: 'Nashta Tiffins',
    category: 'Branding + Print Design',
    year: '2025',
    description:
      'Brand identity system designed for a home-delivery tiffin startup at launch stage, covering logo, print materials, and reusable brand assets for day-one commercial use.',
    tools: ['Illustrator', 'Photoshop'],
    image: '/works/nashta-tiffins/nashta-tiffins-logo.png',
    status: 'completed',
    statusNote: 'Client project, delivered',
    disciplines: ['Brand', 'Print'],
  },
  {
    slug: 'jersey-showcase-reel',
    title: 'Jersey Showcase Reel',
    category: '3D Product Visualization',
    year: '2024',
    description:
      '3D product visualization and reveal reel produced for Mastergrade FC to support their jersey launch on social media. Delivered photorealistic fabric renders and motion sequences using Blender and Photoshop.',
    tools: ['Blender', 'Photoshop'],
    image: '/works/jersey-showcase-reel/jersey-hero.png',
    status: 'completed',
    statusNote: 'Client project, delivered',
    disciplines: ['3D', 'Motion'],
  },
  {
    slug: 'fantasy-character-renders',
    title: 'Fantasy Character Renders',
    category: '3D Art + Character Visualization',
    year: '2024',
    description:
      'Original 3D character design and rendering produced for TojoTalks, a media and content brand based in Hyderabad. Deliverables were scoped for use across digital content, thumbnails, and brand identity applications.',
    tools: ['Blender', 'Photoshop'],
    image: '/works/fantasy-character-renders/tojo-character-render-1.png',
    status: 'completed',
    statusNote: 'Client project, delivered',
    disciplines: ['3D'],
  },
  {
    slug: 'interior-visualization',
    title: 'Interior Visualization',
    category: '3D Visualization',
    year: '2025',
    description:
      'Photorealistic interior renders produced for a residential design project in Manikonda, Hyderabad. Renders were used to present the proposed design to the end client for approval prior to construction and fit-out.',
    tools: ['D5 Render', 'SketchUp', 'Photoshop'],
    image: '/works/interior-visualization/interior-render-2.png',
    status: 'completed',
    statusNote: 'Client project, delivered',
    disciplines: ['3D'],
  },
  {
    slug: 'ppr-infra',
    title: 'PPR Infra',
    category: 'Corporate Branding',
    year: '2026',
    description:
      'Corporate identity and brand system designed for PPR Infra, a Hyderabad-based infrastructure firm requiring professional materials for B2B communications and client-facing proposals.',
    tools: ['Illustrator', 'Photoshop'],
    image: '/works/ppr-infra/ppr-logo.jpg',
    status: 'completed',
    statusNote: 'Client project, delivered',
    disciplines: ['Brand'],
  },
  {
    slug: 'youros',
    title: 'YourOS',
    category: 'Product Design + Full-Stack Development',
    year: '2026',
    description:
      'A project delivery system for architecture and interior practices. It began as VAID OS, built around one practice’s own procedure, and became YourOS: the same product, white-label, installed separately for each studio.',
    tools: ['React', 'TypeScript', 'FastAPI'],
    image: '/works/youros/login.jpg',
    status: 'in-development',
    statusNote: 'Release 1.1.15, November 2026',
    disciplines: ['Product', 'Code'],
  },
];

export const projectCaseStudies = [
  {
    slug: 'youros',
    title: 'YourOS',
    category: 'Product Design + Full-Stack Development',
    year: '2026',
    tools: ['React', 'TypeScript', 'FastAPI'],
    industry: 'Architecture & Interior Design',
    location: 'Hyderabad, India',
    role: 'Product Designer & Full-Stack Developer',
    services: ['Product Design', 'Interface Design', 'Full-Stack Development', 'White-Label Platform'],
    heroImage: '/works/youros/login.jpg',
    overview:
      'VAID OS was built for one architecture and interiors practice, to run every project from first inquiry to handover in one place. YourOS is what it grew into: the same product made white-label, so each practice gets its own installation with its own name, logo, data and set of modules. The screens shown here are the product’s own, captured on demo data.',
    creativeDirection:
      'The starting point was the practice’s existing procedure, which lived in two slide decks. Instead of asking people to learn a new way of working, the system reads that procedure as data. Creating a project lays out its ten stages and their checkpoints automatically, so nobody sets a project up by hand. Everything else a studio needs in a day sits around that: messages, notices that need a sign-off, the team directory, a daily update and a shared reference library.',
    designGoals: [
      'Make the practice’s own procedure the backbone of the product, not a document beside it',
      'Give every project its full checklist the moment it is created: 10 stages and 86 checkpoints per discipline',
      'Keep one calm, legible interface across desktop and phone, in light and dark',
      'Let the same build serve any practice, with the name, logo and modules set per installation',
    ],
    visualIdentity:
      'A design practice runs dozens of projects at once, each moving through the same long sequence of drawings, approvals, site visits and invoices. When that sequence lives in decks, chat groups and memory, steps get missed and nobody can say where a project stands. The practice needed one place that already knew its process.',
    gallery: [
      '/works/youros/login.jpg',
      '/works/youros/overview.jpg',
      '/works/youros/projects.jpg',
      '/works/youros/project.jpg',
      '/works/youros/messages.jpg',
      '/works/youros/announcements.jpg',
      '/works/youros/team.jpg',
      '/works/youros/references.jpg',
      '/works/youros/daily.jpg',
    ],
    process: [
      { title: 'The procedure, read as data', description: 'The practice’s architecture and interior processes were taken from its own decks and written as versioned templates, with each checkpoint traceable to its source slide. Changing the process means editing a template, and projects already running keep the version they started with.' },
      { title: 'VAID OS', description: 'The first version shipped sign-in with roles and permissions, the people directory, team messaging, announcements with acknowledgement, and the Projects module driven by the standard procedure.' },
      { title: 'From one practice to any practice', description: 'YourOS separates the product from the client. The organisation’s name, logo and enabled modules are set per installation and read at runtime, so nothing about one client is compiled into the product.' },
      { title: 'Installing and updating', description: 'Each practice runs its own installation on its own machine or network, with its own database and files. A separate local agent handles the installation’s identity and updates.' },
    ],
    deliverables: [
      'Projects with an auto-generated workflow: phases, checkpoints, progress, invoice milestones, timeline and calendar',
      'Sign-in, seven roles and a permission matrix enforced on the server',
      'Direct and group messaging with mentions, replies and reactions',
      'Announcements with audience targeting and acknowledgement',
      'Team directory, daily update and a shared reference library',
      'Per-installation branding and module entitlement',
      'A Windows installer and an operator guide',
    ],
    outcome:
      'The product core is built and released: the current release is 1.1.15, from November 2026. The management centre and the public client portal are planned and not built yet. YourOS is shown here as a working product in development, not as a launched service.',
  },
  {
    slug: 'rakshield',
    title: 'RakShield',
    category: 'Computer Vision + Full-Stack Development',
    year: '2026',
    tools: ['Python', 'YOLOv8', 'React'],
    industry: 'Residential Security',
    location: 'Hyderabad, India',
    role: 'Product Designer & Full-Stack Developer',
    services: ['Product Design', 'Interface Design', 'Computer Vision', 'Full-Stack Development'],
    heroImage: '/works/rakshield/view-gate.jpg',
    overview:
      'RakShield is a security system for an apartment building, built to run on hardware the owner already has. It takes the pictures from ordinary CCTV cameras, watches the areas you outline, and tells you at the moment something matters, instead of leaving you to search the recordings afterwards. Nothing is sent to a cloud service. The camera views on this page are illustrations, because the real ones show real residents.',
    creativeDirection:
      'The product is organised around the four questions an owner actually asks: is someone hanging around, is my bay taken, was the gate left open, and who was that. Each has its own rule and its own screen. Most of the design work went into deciding when to stay quiet. Walking through a zone is not loitering. A face is given a name only once two of the last four frames agree. Repeat alerts are held back, and the same event ranks higher at night than in the day.',
    designGoals: [
      'Tell the owner as it happens, not after an incident',
      'Keep every picture inside the building: no cloud service and no subscription',
      'Make an alert mean something, so that it is never switched off out of annoyance',
      'Run on a single ordinary laptop, alongside the cameras that were already installed',
    ],
    visualIdentity:
      'A recorder with six cameras keeps everything and notices nothing. Nobody watches the screens, so a stranger at the gate at night, a gate left open or a car in the wrong bay is only found later, by scrubbing back through hours of footage. The services that do notice these things send the video to someone else’s servers and charge for each camera.',
    gallery: [
      '/works/rakshield/view-gate.jpg',
      '/works/rakshield/view-parking.jpg',
      '/works/rakshield/view-lobby.jpg',
    ],
    process: [
      { title: 'Zones and rules', description: 'You outline an area on the live picture and say what it is. There are five kinds: loitering, a parking bay, a vehicle that overstays, a gate, and a line that counts crossings in each direction. Each kind has its own rule, with its own limits.' },
      { title: 'Making it fit on a laptop', description: 'Six cameras on one modest machine meant spending effort only where something is happening. Each camera is checked a few times a second when there is movement and far less often when the scene is still, and a parked bay is watched with a cheap comparison of the picture before the detector is asked.' },
      { title: 'Recognising people, carefully', description: 'Faces are matched on the machine itself. Blurred, dark and side-on faces are thrown out before matching, and a name is committed only when several frames agree. People the system has not seen are grouped as unknown, to be named, assigned or dismissed later.' },
      { title: 'Alerts worth reading', description: 'Every alert has a priority from low to critical, worked out from what happened, who it was and the time of night. It arrives on Telegram and as a notification from the app, with a snapshot, and repeats are held back for a set time.' },
    ],
    deliverables: [
      'Live monitoring of several cameras, with zones drawn on the picture',
      'Loitering, parking bay, vehicle overstay, gate and line-crossing rules',
      'A parking board and a gate log, with long-open gate alerts on a schedule',
      'On-device face recognition with a people directory for known and unknown faces',
      'Alerts on Telegram and as app notifications, ranked by priority',
      'An installable dashboard for phone and desktop, with events, analytics and diagnostics',
      'Docker deployment on a single machine, with automatic deploys and rollback',
    ],
    outcome:
      'RakShield runs today at one apartment building, on six cameras and a single laptop used as a server. It is a working system in development, not a product on sale. Its own documentation lists what is still to do, including stronger access control, encryption of what it stores and a test gate before each deployment.',
  },
  {
    slug: 'smart-home',
    title: 'Smart Home Digital Twin',
    category: 'Interactive 3D + Home Automation',
    year: '2026',
    tools: ['React Three Fiber', 'three.js', 'Home Assistant'],
    industry: 'Personal Project',
    location: 'Hyderabad, India',
    role: 'Designer & Developer',
    services: ['3D Reconstruction', 'Interface Design', 'Home Automation', 'Web Development'],
    heroImage: '/works/smart-home/light-warm.jpg',
    overview:
      'An interactive 3D twin of my own bedroom that stays in step with the real room. It was rebuilt from an Apple RoomPlan LiDAR scan and photographs, and it mirrors the room’s devices through Home Assistant. The video on this page was filmed in the room: a colour is tapped on the twin, on an iPad, and the wall light changes with it. It covers one room today, and it is a personal project still in development.',
    creativeDirection:
      'Most smart-home apps are lists of switches. This one shows the room itself. The scan gives the walls and the large furniture; every other object is placed by hand in room coordinates and records where its size came from, whether the scan, a photograph or an estimate. On top of that model, each device has a visible behaviour: the wall light takes its real colour and brightness, the projector throws a beam at its screen, the AC shows the temperature it is set to, and daylight follows the sun’s position.',
    designGoals: [
      'Rebuild the room accurately enough to recognise at a glance, and be honest about what is measured and what is estimated',
      'Show each device’s real state in the model, not in a list beside it',
      'Keep Home Assistant as the source of truth, with its access token held on the backend and never in the browser',
      'Make it installable on an iPad and comfortable to use by touch',
    ],
    visualIdentity:
      'A smart home is usually controlled through a list of device names. That says nothing about where a device is or what it is doing to the room. I wanted to look at the room, touch the thing I meant and see the result in the same picture.',
    gallery: [
      '/works/smart-home/light-warm.jpg',
      '/works/smart-home/sun-midday.jpg',
      { src: '/works/smart-home/live-light.mp4' },
      '/works/smart-home/room-3d.jpg',
      '/works/smart-home/room-labels.jpg',
      '/works/smart-home/room-plan.jpg',
      '/works/smart-home/light-blue.jpg',
      '/works/smart-home/projector.jpg',
      '/works/smart-home/ipad-light.jpg',
      '/works/smart-home/cut-tv.jpg',
    ],
    process: [
      { title: 'Scan', description: 'The room was scanned with Apple RoomPlan. A converter reads the scan file and works out the room’s frame from its walls.' },
      { title: 'Rebuild', description: 'Each object is placed in room coordinates in a single scene file, with its source, its confidence and the photographs it appears in. The viewer and the 3D export are built from the same code, so they cannot drift apart.' },
      { title: 'Connect', description: 'A small backend holds the connection to Home Assistant and passes device states to the viewer over a WebSocket. Commands go the other way through an allowlist with validation and a rate limit.' },
      { title: 'Test', description: 'The live behaviour was first built and tested against a simulated Home Assistant that speaks the real protocol, then tried in the room with the wall light.' },
    ],
    deliverables: [
      '3D viewer with orbit, plan and elevation views, and a first-person walk',
      'Automatic cut-away of the walls facing the camera',
      'Object selection with dimensions, source and confidence',
      'Live wall light, projector, AC display and daylight',
      'Touch controls for each device, installable as an app on an iPad',
      'Per-object and whole-room 3D export',
    ],
    outcome:
      'One room is modelled and the wall light is shown working live in the video. The remaining devices were built and tested against a simulated Home Assistant, and the curtains wait for a controller. The next step is the rest of the house, one scanned room at a time.',
  },
  {
    slug: 'event-3d',
    title: 'Event Venues in 3D',
    category: 'Interactive 3D + Event Design',
    year: '2026',
    tools: ['React Three Fiber', 'three.js', 'Blender'],
    industry: 'Events & Exhibitions',
    location: 'Hyderabad, India',
    role: '3D Modeller & Web Developer',
    services: ['3D Modelling', 'Interactive Presentation', 'Spatial Planning', 'Web Development'],
    heroImage: '/works/event-3d/cradle-evening.jpg',
    overview:
      'Four event and exhibition spaces, each modelled to scale and opened from a link on a phone, tablet or computer. A cradle ceremony on a 40,000 sq ft lawn. An 80 × 160 ft PVC event shed with its seating worked out. The NAREDCO property show, rebuilt for the web from its designer’s 3ds Max file. And a design proposal for a Kids’ Fair in 2027. In each one the client can orbit, walk through at eye level and check the plan before anything is built.',
    creativeDirection:
      'A decor plan is normally approved from a sketch and a few renders, and the surprises arrive on site. These models put the plan on the real ground first: the venue’s own master plan, real stage sizes, real aisle widths. Every structure can be tapped for its details, and the numbers come from the model. The shed’s chair count, for example, is calculated from the usable floor around the stage, the screens and the aisles.',
    designGoals: [
      'Model each venue to scale on its real site or hall drawing',
      'Let a client open it from a link, with nothing to install',
      'Show the plan from above, from the entrance and at eye level',
      'Keep every figure traceable to the model, and label what is assumed',
    ],
    visualIdentity:
      'Event layouts are agreed from drawings that most clients cannot read as a space. Whether the stage is too far from the seating, or the entrance lands in the wrong place, is found out when the structure is already standing. The client needed to walk the plan while it could still change.',
    gallery: [
      '/works/event-3d/cradle-evening.jpg',
      '/works/event-3d/shed-walkway.jpg',
      '/works/event-3d/naredco-phone.jpg',
      '/works/event-3d/cradle-aerial.jpg',
      '/works/event-3d/cradle-flute.jpg',
      '/works/event-3d/cradle-cradle.jpg',
      '/works/event-3d/shed-plan-labelled.jpg',
      '/works/event-3d/shed-stage.jpg',
      '/works/event-3d/naredco-gate.jpg',
      '/works/event-3d/naredco-expo.jpg',
      '/works/event-3d/fair-gate-a.jpg',
      '/works/event-3d/fair-gate-night.jpg',
      '/works/event-3d/fair-hall.jpg',
      '/works/event-3d/fair-plaza.jpg',
    ],
    process: [
      { title: 'Cradle ceremony', description: 'The decor plan for a cradle ceremony, set on the venue’s party lawn from its master plan and built from the client’s sketch and references: the main stage, the cradle stage, seating, dining, activity stalls and the entrance pathway, in day and evening light. It was revised across several rounds of client feedback.' },
      { title: 'PVC event shed', description: 'An 80 × 160 ft shed with a 40 ft stage, LED walls, a lighting truss, a PA and a clear 10 ft central walkway. Two seating layouts are calculated from the usable floor: 1,518 chairs and 1,553 chairs.' },
      { title: 'NAREDCO property show', description: 'The exhibition was designed by its designer in 3ds Max. My part was bringing that file to the web: all 867 objects rebuilt, the materials converted, and the designer’s ten camera views reproduced exactly in a browser viewer.' },
      { title: 'Kids’ Fair 2027', description: 'A design proposal, at concept stage: three options for the main entrance gateway, and a spatial plan for a 48 × 72 m hall in twelve districts, laid out around the hall’s real doors and exits.' },
    ],
    deliverables: [
      'Four browser-based 3D models, each opened from a link',
      'Orbit, plan, front and side views, and an eye-level walkthrough',
      'Tap-to-inspect details for structures and districts',
      'Day and evening lighting',
      'Seating layouts with calculated chair counts',
      'Design options that can be switched and compared',
    ],
    outcome:
      'The cradle ceremony, shed and NAREDCO models were made as client presentations and revised with feedback. The Kids’ Fair work is a proposal for an event in February 2027 and has not been built. None of these is presented here as a finished event.',
  },
  {
    slug: 'crave-theory',
    title: 'Crave Theory',
    category: 'Brand Identity + Web Experience',
    year: '2026',
    tools: ['Illustrator', 'Photoshop', 'WordPress'],
    industry: 'Hospitality & Food Service',
    location: 'Canada',
    role: 'Brand Designer',
    services: ['Brand Identity', 'Website Design', 'Visual System'],
    heroImage: '/works/crave-theory/crave-theory-logo.png',
    overview:
      'Crave Theory commissioned a full brand build for a new coffee and dessert shop concept with no prior identity in place. The project scope covered everything from logo and visual system through to a live WordPress website. The client required a brand that could operate consistently across physical and digital touchpoints from day one.',
    creativeDirection:
      'The project began with a brand brief and reference review to align on business objectives and target audience before any visual direction was set. Logo development focused on producing a mark with strong legibility at small sizes — a key requirement for packaging and menu use. Typography and colour selections were made with brand consistency and commercial application in mind, ensuring the system could be handed off and applied independently by the client across future materials.',
    designGoals: [
      'Deliver a complete brand identity system usable across print and digital without format-specific redesign',
      'Produce a logo that meets legibility requirements for packaging, signage, and menu applications',
      'Build and launch a WordPress website aligned to the approved brand system',
      'Hand off print-ready source files and brand guidelines suitable for production use',
    ],
    visualIdentity:
      'The client needed a complete brand identity designed to function across signage, packaging, menus, and a website without any existing visual assets or brand guidelines to build from. The design challenge was to establish a clear brand system from scratch that would hold up across both print production and digital use, while remaining practical to apply across multiple formats without custom rework each time.',
    gallery: [
      '/works/crave-theory/crave-theory-logo.png',
      '/works/crave-theory/crave-theory-website-1.png',
      '/works/crave-theory/crave-theory-website-2.png',
    ],
    process: [
      { title: 'Brief & Discovery', description: 'Conducted a structured brand brief with the client to document business objectives, target audience, competitive context, and required touchpoints before beginning any design work.' },
      { title: 'Identity Development', description: 'Developed logo concepts and visual direction in Illustrator, presenting options for client review. Feedback was incorporated through defined revision rounds until the mark and supporting system were client-approved.' },
      { title: 'System Build & Web Design', description: 'Extended the approved identity into a full visual system covering colour, typography, and layout rules. Designed the WordPress website to reflect the brand system across all pages.' },
      { title: 'Production & Handoff', description: 'Prepared print-ready files for packaging and signage, exported web-optimised assets, and delivered organised source files with usage documentation for the client\'s ongoing use.' },
    ],
    deliverables: [
      'Primary logo and alternate lockups (AI, PDF, PNG, SVG)',
      'Brand colour palette and typography specification',
      'Print-ready menu and packaging templates',
      'Signage-ready logo files at required dimensions',
      'Responsive WordPress website',
      'Brand guidelines document',
      'Organised source file handoff package',
    ],
    outcome:
      'The project was completed and delivered as a client-approved brand system covering all required touchpoints within the agreed project scope. The client received a consistent visual identity ready for immediate use across print production and the live website. All files were handed off in print-ready and web-ready formats suitable for independent use by the client and third-party vendors.',
  },
  {
    slug: 'interior-visualization',
    title: 'Interior Visualization',
    category: '3D Visualization',
    year: '2025',
    tools: ['D5 Render', 'SketchUp', 'Photoshop'],
    industry: 'Residential Interior Design',
    location: 'Manikonda, Hyderabad, India',
    role: '3D Visualizer',
    services: ['Architectural Visualization', 'Interior Rendering', 'Post Processing'],
    heroImage: '/works/interior-visualization/interior-render-2.png',
    overview:
      'This project was commissioned by a residential interior design client in Manikonda, Hyderabad, requiring photorealistic renders of a proposed interior layout before construction and fit-out commenced. The renders served as the primary communication tool between the designer and end client, enabling design decisions to be reviewed and approved without physical samples or site visits. Deliverables were scoped to cover key rooms, material selections, and lighting conditions accurately represented in each frame.',
    creativeDirection:
      'The production workflow was built in SketchUp for spatial modelling and D5 Render for real-time rendering, with post-processing completed in Photoshop to correct exposure, colour calibration, and output resolution for client presentation. Camera positions were agreed with the interior designer before rendering began to ensure each frame addressed the specific rooms and angles required by the project scope. Material assignments were mapped directly to the designer\'s specification sheet to maintain accuracy across all deliverables.',
    designGoals: [
      'Produce photorealistic renders that accurately represent the specified material selections and furniture layout',
      'Ensure lighting conditions in each render reflect the proposed artificial and natural light sources in the design brief',
      'Deliver client-approved, presentation-ready image files at sufficient resolution for screen and print review',
      'Complete the render set within the agreed project timeline to support the client\'s pre-construction approval process',
    ],
    visualIdentity:
      'The client required renders that accurately represented specified materials, furniture placement, and natural and artificial lighting conditions so that the end client could make informed decisions before committing to fit-out. The design challenge was to produce output that was technically precise enough to function as a client-approval document, while ensuring that proportions and finishes matched the actual specification rather than an idealised version of the space.',
    gallery: [
      '/works/interior-visualization/interior-render-2.png',
      '/works/interior-visualization/interior-render-1.png',
      '/works/interior-visualization/interior-render-3.png',
      '/works/interior-visualization/interior-render-4.png',
    ],
    process: [
      { title: 'Brief and Scope Review', description: 'Reviewed the interior designer\'s specification documents, floor plans, and material schedules to establish which rooms and camera angles were required, and confirmed the deliverable format and resolution with the client before beginning production.' },
      { title: 'Modelling and Scene Setup', description: 'Built the spatial model in SketchUp based on the provided floor plan, assigned materials in line with the specification sheet, and configured lighting rigs in D5 Render to reflect the proposed artificial and natural light sources described in the brief.' },
      { title: 'Rendering and Revision Rounds', description: 'Produced initial render outputs for client review, then completed revision rounds addressing feedback on material accuracy, camera framing, and lighting balance until each frame met the client requirements and was approved for final output.' },
      { title: 'Post Processing and Delivery', description: 'Applied post-processing in Photoshop for exposure correction, colour grading to match real-world material tones, and output sharpening. Delivered final print-ready and screen-ready image files in the agreed formats for client use in presentations and approval documentation.' },
    ],
    deliverables: [
      'Photorealistic interior render set covering all agreed rooms and camera angles',
      'Post-processed image files in print-ready and screen-ready resolution',
      'Revision outputs produced during client review rounds',
      'Final client-approved image files for use in pre-construction presentation documentation',
    ],
    outcome:
      'The completed render set was delivered to the interior designer for presentation to the end client, providing a clear visual reference for all material selections, spatial proportions, and lighting conditions prior to fit-out. The renders fulfilled their intended commercial application as a client-approval tool, allowing design decisions to be confirmed before construction costs were committed. All deliverables were produced within the agreed project scope and timeline.',
  },
  {
    slug: 'nashta-tiffins',
    title: 'Nashta Tiffins',
    category: 'Branding + Print Design',
    year: '2025',
    tools: ['Illustrator', 'Photoshop'],
    industry: 'Food & Beverage Startup',
    location: 'India',
    role: 'Brand Designer',
    services: ['Logo Design', 'Print Design', 'Brand Assets'],
    heroImage: '/works/nashta-tiffins/nashta-tiffins-logo.png',
    overview:
      'Nashta Tiffins is a home-delivery tiffin service that commissioned a complete brand identity ahead of its launch. The client had no existing brand and required a system that could be applied to physical print materials and basic digital use from day one. The project scope covered logo design, print-ready packaging and voucher assets, and a self-contained brand system built for a limited startup budget.',
    creativeDirection:
      'The approach focused on building a compact, logo-led brand system that could be applied directly to print production without adaptation. Typography and mark selection were guided by legibility at reduced sizes and compatibility with standard print workflows. Colour choices were limited to a workable palette that reduces print costs and maintains brand consistency across different material formats. All assets were structured for client-managed reuse across packaging and marketing collateral.',
    designGoals: [
      'Deliver a complete brand identity system suitable for launch-stage commercial application',
      'Produce print-ready logo files, packaging assets, and voucher layouts meeting standard production specifications',
      'Design a self-contained brand system the client can apply independently without additional design resource',
      'Ensure brand consistency across physical print formats including packaging, carry materials, and promotional vouchers',
    ],
    visualIdentity:
      'The primary design challenge was building a functional brand system with no prior identity to build on, while keeping deliverables practical for a business operating on a tight launch budget. The identity needed to work legibly at small print sizes — on packaging, carry materials, and vouchers — and remain consistent without requiring ongoing design support. Client requirements prioritised usability and print compatibility over decorative treatment.',
    gallery: [
      '/works/nashta-tiffins/nashta-tiffins-logo.png',
      '/works/nashta-tiffins/nashta-tiffins-packaging.png',
      '/works/nashta-tiffins/nashta-tiffins-print.jpg',
      { src: '/works/nashta-tiffins/nashta-3d-reveal.mp4' },
    ],
    process: [
      { title: 'Client Brief and Requirements Gathering', description: 'Reviewed the client\'s business model, target customer, and immediate print requirements. Defined project scope, format specifications, and the deliverables list before beginning any visual work.' },
      { title: 'Logo Concept Development', description: 'Developed logo directions suited to the food delivery category with attention to legibility at small print sizes. Presented initial concepts to the client with rationale tied to brand communication and practical use cases.' },
      { title: 'Revision Rounds and Client Approval', description: 'Incorporated client feedback across structured revision rounds, refining the mark, typography, and colour decisions until the identity met the client\'s requirements and was approved for production.' },
      { title: 'Print-Ready Asset Production and Handoff', description: 'Prepared all final files in print-ready formats across required applications — packaging, vouchers, and carry materials. Delivered structured source files and production-ready exports for immediate commercial use.' },
    ],
    deliverables: [
      'Primary logo in vector format (AI, SVG, PNG)',
      'Colour and monochrome logo variants',
      'Print-ready packaging layout',
      'Promotional voucher design',
      'Carry material artwork',
      'Brand colour and typography reference sheet',
      'Production-ready export files for all applications',
    ],
    outcome:
      'The completed brand system gave Nashta Tiffins a consistent, usable identity ready for print production at launch. All deliverables were handed over in client-approved, print-ready formats covering the full range of physical brand applications. The system is structured so the client can apply it independently across new print runs without returning to a designer for routine updates.',
  },
  {
    slug: 'fantasy-character-renders',
    title: 'Fantasy Character Renders',
    category: '3D Art + Character Visualization',
    year: '2024',
    tools: ['Blender', 'Photoshop'],
    industry: 'Media & Content',
    location: 'Hyderabad, India',
    role: '3D Character Artist',
    services: ['Character Design', '3D Modeling', 'Texturing', 'Lighting', 'Rendering'],
    heroImage: '/works/fantasy-character-renders/tojo-character-render-2.png',
    overview:
      'TojoTalks commissioned original 3D character assets to support their media and content brand. The project required a fully designed and rendered character that could function across multiple digital touchpoints, including content thumbnails, social media, and brand identity materials. All work was completed in 2024 using Blender and Photoshop.',
    creativeDirection:
      'Character design began with reference gathering and concept direction aligned to the client\'s brand identity and content style. Modeling, texturing, and shading were developed in Blender with each pass reviewed against the client\'s usability requirements. Lighting setups were tested across multiple render outputs to ensure the assets read clearly in both full-resolution presentation and thumbnail-scale applications.',
    designGoals: [
      'Deliver a fully modeled, textured, and rendered original 3D character meeting client-approved design specifications',
      'Produce renders suitable for direct use in digital content, thumbnails, and brand identity materials',
      'Ensure visual consistency across multiple output formats and scale requirements',
      'Complete the project within the agreed production workflow and revision rounds',
    ],
    visualIdentity:
      'The client needed production-quality 3D character renders that were versatile enough to serve both as standalone brand assets and as recurring visual identifiers within their content output. The design had to be distinct and consistent — built to hold up at varying sizes and across different digital formats without requiring reshoots or reworks for each use case.',
    gallery: [
      { src: '/works/fantasy-character-renders/tojo-character-turntable.mp4', playbackRate: 0.25 },
      '/works/fantasy-character-renders/tojo-character-render-1.png',
      '/works/fantasy-character-renders/tojo-character-render-2.png',
    ],
    process: [
      { title: 'Brief & Direction', description: 'Reviewed client requirements, agreed on character concept direction, and defined the scope of deliverables including format requirements and intended commercial applications.' },
      { title: 'Modeling & Texturing', description: 'Built character geometry in Blender, developed surface materials, and iterated on texturing to meet the client\'s visual identity expectations and brand consistency standards.' },
      { title: 'Lighting & Rendering', description: 'Configured lighting setups suited to both hero renders and thumbnail use, running test renders to validate legibility and output quality across required formats.' },
      { title: 'Client Review & Final Delivery', description: 'Presented renders for client review, addressed revision rounds, and delivered final production-ready files approved for use across digital content and brand materials.' },
    ],
    deliverables: [
      'High-resolution production-ready character renders (PNG)',
      'Multiple render outputs configured for thumbnail and full-size digital use',
      '3D scene source file (Blender)',
      'Composited final assets via Photoshop',
      'Client-approved final file package',
    ],
    outcome:
      'The completed character renders were delivered to TojoTalks as production-ready assets covering their stated digital content and brand identity requirements. The outputs were approved by the client and structured for direct use without further rework. The project was completed within the agreed scope and production workflow.',
  },
  {
    slug: 'jersey-showcase-reel',
    title: 'Jersey Showcase Reel',
    category: '3D Product Visualization',
    year: '2024',
    tools: ['Blender', 'Photoshop'],
    industry: 'Sports & Apparel',
    location: 'Remote',
    role: '3D Visualizer & Motion Designer',
    services: ['Product Visualization', 'Motion Design', 'Reveal Animation'],
    heroImage: '/works/jersey-showcase-reel/jersey-hero.png',
    overview:
      'Mastergrade FC commissioned a 3D product visualization and reveal reel for their new football jersey ahead of a social media launch. The project required photorealistic fabric rendering, controlled camera motion, and a final output suitable for direct publication on Instagram. All work was completed in Blender and Photoshop in 2024.',
    creativeDirection:
      'The project was scoped around three deliverables: static render frames, motion reveal sequences, and a compiled reel for social media use. Fabric geometry and material shading were built in Blender to meet the client\'s requirement for photorealistic quality. Studio lighting was configured to prioritize surface detail and jersey color accuracy. Camera animation paths were kept simple and deliberate to keep the focus on the product throughout each sequence.',
    designGoals: [
      'Produce photorealistic 3D renders of the football jersey suitable for commercial social media use',
      'Simulate fabric geometry and surface materials to accurately represent the physical product',
      'Deliver motion sequences formatted for Instagram publication without additional editing',
      'Meet client-approved quality standards across static and animated outputs within the agreed project scope',
    ],
    visualIdentity:
      'The client needed a professional product reveal that would communicate jersey design quality and brand identity to their audience without access to physical photography. The design challenge was producing fabric simulation and surface rendering accurate enough to serve as the primary product communication, while keeping motion sequences concise and optimized for social media playback.',
    gallery: [
      '/works/jersey-showcase-reel/jersey-hero.png',
      { src: '/works/jersey-showcase-reel/jersey-reveal-2.mp4' },
      { src: '/works/jersey-showcase-reel/jersey-reveal-1.mp4' },
      { src: '/works/jersey-showcase-reel/jersey-reveal-4.mp4' },
    ],
    process: [
      { title: 'Brief & Scope Definition', description: 'Reviewed client requirements for the jersey reveal including platform specifications, motion style, and brand consistency guidelines. Confirmed deliverable formats and revision rounds before production began.' },
      { title: '3D Modelling & Material Setup', description: 'Built jersey geometry in Blender with attention to fabric fold behavior, seam placement, and surface topology. Configured physically-based materials to accurately represent the fabric type and color specified by the client.' },
      { title: 'Lighting & Render Configuration', description: 'Set up studio lighting to support surface texture visibility and correct jersey color representation across all render outputs. Render settings were optimized for output quality suitable for social media publication.' },
      { title: 'Motion Design & Final Delivery', description: 'Animated camera sequences and exported render passes for the reveal reel. Composited final sequences in Photoshop, compiled the client-approved reel, and delivered all production files and final assets.' },
    ],
    deliverables: [
      'Photorealistic static render frames of the jersey (PNG, print-ready resolution)',
      'Motion reveal sequences formatted for Instagram (MP4)',
      'Compiled product showcase reel (MP4, client-approved)',
      'Source Blender project file',
      'Photoshop compositing project file',
    ],
    outcome:
      'The completed reel was delivered to Mastergrade FC for use in their jersey launch on Instagram. All render outputs met the client\'s photorealism requirement and were cleared for publication without further post-production. The project was completed within the agreed scope and revision rounds, resulting in a finished product visualization asset the client could use directly for commercial communication.',
  },
  {
    slug: 'ppr-infra',
    title: 'PPR Infra',
    category: 'Corporate Branding',
    year: '2026',
    tools: ['Illustrator', 'Photoshop'],
    industry: 'Construction & Infrastructure',
    location: 'Hyderabad, India',
    role: 'Brand Designer',
    services: ['Corporate Identity', 'Brand System', 'Business Collateral'],
    heroImage: '/works/ppr-infra/ppr-logo.jpg',
    overview:
      'PPR Infra commissioned a complete corporate identity to support their positioning in the B2B infrastructure sector. The company had no formal visual identity in place and needed a brand system that could be applied consistently across client proposals, formal communications, and business collateral. The project scope covered logo design, brand guidelines, and print-ready business materials.',
    creativeDirection:
      'The brand system was built around geometric structure, disciplined typographic alignment, and a restrained colour palette suited to the construction and infrastructure sector. Design decisions prioritised usability across both print and digital applications, ensuring the identity held up consistently at business card scale through to proposal headers. All assets were produced in Illustrator and Photoshop and delivered as print-ready, client-approved files with clear usage parameters.',
    designGoals: [
      'Deliver a corporate logo and brand mark suitable for formal B2B client meetings and printed proposals',
      'Establish a brand system with consistent colour, typography, and spacing rules for internal and external communications',
      'Produce print-ready business collateral including letterhead and business card layouts',
      'Ensure all deliverables meet commercial application requirements across both digital and offset print formats',
    ],
    visualIdentity:
      'The client operated without any visual identity, which created inconsistency across client-facing materials and limited their credibility in formal B2B engagements. The design challenge was to build a corporate identity from scratch that communicated professionalism and reliability, while remaining practical enough to scale across multiple collateral formats without requiring ongoing design support.',
    gallery: [
      '/works/ppr-infra/ppr-logo.jpg',
      '/works/ppr-infra/ppr-infra-brand-poster.jpg',
    ],
    process: [
      { title: 'Client Brief & Requirements Gathering', description: 'Conducted a structured intake to document client requirements, target audience, competitor positioning, and intended applications. Established the project scope, revision rounds, and delivery format before any design work began.' },
      { title: 'Logo Concept Development', description: 'Developed multiple logo directions focused on geometric mark construction, structural balance, and legibility at small sizes. Presented initial concepts to the client with clear rationale tied to brand objectives and sector expectations.' },
      { title: 'Revision & Brand System Definition', description: 'Incorporated client feedback through structured revision rounds to finalise the primary mark, colour palette, and typography. Defined brand consistency rules covering spacing, sizing, and approved colour applications.' },
      { title: 'Collateral Production & Handoff', description: 'Produced print-ready business collateral — including letterhead and business card layouts — in adherence to the finalised brand system. Delivered organised source files in Illustrator and Photoshop formats alongside a documented brand reference for future use.' },
    ],
    deliverables: [
      'Primary logo in vector format (AI, SVG, PDF)',
      'Logo usage guidelines covering colour, spacing, and minimum size',
      'Business card layout — print-ready CMYK files',
      'Letterhead template — print-ready A4 layout',
      'Brand colour and typography reference sheet',
      'Packaged source files (Illustrator, Photoshop)',
    ],
    outcome:
      'The project was completed and all deliverables were handed over as print-ready, client-approved files. PPR Infra received a complete brand system applicable across their formal B2B communications, proposals, and business collateral without requiring further design intervention for standard applications. The identity provides a consistent visual foundation the company can use independently going forward.',
  },
];

export function getProjectCaseStudy(slug: string) {
  return projectCaseStudies.find((project) => project.slug === slug);
}

export const capabilityGroups = [
  {
    title: 'Design',
    items: ['Branding', 'Logo Design', 'UI Design', 'Print Design'],
  },
  {
    title: '3D & Motion',
    items: ['3D Rendering', 'Lighting', 'Architectural Visualization', 'Motion Design'],
  },
  {
    title: 'Product & Code',
    items: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Real-time Interfaces'],
  },
  {
    title: 'Tools',
    items: ['Blender', 'Figma', 'Photoshop', 'Illustrator', 'D5 Render', 'SketchUp', 'WordPress', 'Canva'],
  },
];

/* ── Now building ────────────────────────────────────────────────────────────
   Work that exists but is not finished or not yet released. Stages are stated
   as they are; nothing here is presented as launched. */
export const nowBuilding = [
  {
    title: 'QR takeaway ordering',
    project: 'Kadhamba’s Kitchen',
    stage: 'Built, awaiting release',
    note: 'Ordering ahead from a code, without a table. Built and tested; not yet switched on in the restaurant.',
    updated: 'December 2026',
  },
  {
    title: 'Reports and analytics',
    project: 'Kadhamba’s Kitchen',
    stage: 'In development',
    note: 'A reporting catalogue over orders, items, tables and the payments staff record. Not yet in service.',
    updated: 'December 2026',
  },
  {
    title: 'This portfolio',
    project: 'Creative technology refresh',
    stage: 'In review',
    note: 'A new case-study format, a film for every project and a status label on each one.',
    updated: 'December 2026',
  },
];

/* ── Experiments ─────────────────────────────────────────────────────────────
   Explorations, labelled as such. Each one is something that exists and can be
   seen: on this site or in the case study it links to. */
export const experiments = [
  {
    key: 'film',
    title: 'Product films rendered from code',
    note: 'Every film on this site is React components, rendered frame by frame: three for Kadhamba’s Kitchen and one for each other project, 28,002 frames in all. The people are vector rigs drawn and animated in code, every screen and render is the project’s own, and the scores are synthesised rather than sampled.',
    tags: ['Remotion', 'React', 'Sound synthesis'],
    href: '/projects/kadhambas#film',
    linkLabel: 'Watch the films',
  },
  {
    key: 'glass',
    title: 'Liquid glass',
    note: 'An optical material for the web, layered from blur, a moving specular highlight and an SVG displacement filter. It is the surface behind this site’s navigation and buttons.',
    tags: ['CSS', 'SVG filters'],
  },
  {
    key: 'motion',
    title: 'One motion system',
    note: 'A single timing and easing file behind every reveal, the pinned gallery, the page transitions and the cursor on this site, with fallbacks for touch, reduced motion and no JavaScript.',
    tags: ['anime.js', 'Scroll-driven'],
  },
] as const;

/** What a new enquiry can be about. */
export const engagements = [
  {
    title: 'Brand identity and print',
    note: 'Logos, visual systems and production-ready files.',
  },
  {
    title: '3D visualization and motion',
    note: 'Interiors, product reveals and character renders.',
  },
  {
    title: 'Product design and development',
    note: 'Web applications, designed and built end to end.',
  },
];

export const galleryItems = [
  { label: 'Logo Explorations', image: '/gallery/logos.svg' },
  { label: 'Poster Studies', image: '/gallery/posters.svg' },
  { label: 'Render Frames', image: '/gallery/renders.svg' },
  { label: 'UI Frames', image: '/gallery/ui-screens.svg' },
  { label: 'Brand Marks', image: '/gallery/brand-marks.svg' },
];

export const processSteps = [
  {
    title: 'Discovery',
    description: 'The project starts with a structured brief covering business objectives, target audience, existing brand assets, and application requirements. This defines the project scope and prevents misalignment before any design work begins.',
    outputs: ['Project brief', 'Competitive reference audit', 'Defined deliverable list'],
  },
  {
    title: 'Design',
    description: 'Initial concepts are developed against the agreed brief, with each direction grounded in the client\'s brand requirements and commercial application — whether that\'s a logo system, a 3D visualization, or a print layout.',
    outputs: ['Logo or concept directions', 'Color and typography selections', 'Initial layout or render compositions'],
  },
  {
    title: 'Refinement',
    description: 'Client feedback is consolidated and addressed across structured revision rounds, with changes tracked against the original brief to maintain brand consistency and scope.',
    outputs: ['Consolidated revision rounds', 'Cross-application consistency checks', 'Client-approved design direction'],
  },
  {
    title: 'Delivery',
    description: 'Final files are prepared to print-ready or production-ready specifications, organized for handoff, and supplied with usage notes so the client can apply the work without ambiguity.',
    outputs: ['Print-ready or production files', 'Source files organized by application', 'Brand usage guidelines'],
  },
];

export const contactItems = [
  { label: 'Email', value: 'kolansaiteja15@gmail.com', href: 'mailto:kolansaiteja15@gmail.com' },
  { label: 'Phone', value: '+91 9032100359', href: 'tel:+919032100359' },
];

