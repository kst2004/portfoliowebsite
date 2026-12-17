/* ============================================================================
   KADHAMBA'S KITCHEN — case study content
   ----------------------------------------------------------------------------
   Everything here was checked against the application's source and a local run
   of it. Three rules it is held to:

     · A feature is described only if it is implemented. What is built but not
       released, and what is not built, are listed as exactly that (see `scope`).
     · Every screen is a capture of the real application, running on demo data
       with fictional guests. Nothing is mocked up.
     · Numbers are counts taken from the repository, dated in `asOf`.
   ========================================================================== */

const dir = '/projects/kadhambas';

export const asOf = 'December 2026';

export type Film = {
  key: string;
  /** "01" — its place in the set. */
  number: string;
  /** Short name, for the selector. */
  name: string;
  title: string;
  /** One line on what this film is. */
  blurb: string;
  poster: string;
  hd: string;
  sd: string;
  length: string;
  /** ISO 8601, for structured data. */
  duration: string;
  /** A text account of the film, for anyone who cannot or would rather not
   *  watch it. None of the films has speech. */
  outline: string[];
};

const filmFiles = (key: string) => ({
  poster: `${dir}/kadhambas-${key}-poster.jpg`,
  hd: `${dir}/kadhambas-${key}-1080p.mp4`,
  sd: `${dir}/kadhambas-${key}-720p.mp4`,
});

/** Three short films about the same piece of work. */
export const films: Film[] = [
  {
    key: 'story',
    number: '01',
    name: 'The story',
    title: 'Kadhamba\u2019s Kitchen — from paper to one system',
    blurb: 'A restaurant running on paper, and what I built for it.',
    ...filmFiles('story'),
    length: '0:48',
    duration: 'PT48S',
    outline: [
      'The Kadhamba\u2019s Kitchen mark, and the line \u201cA restaurant with two kitchens, and no system.\u201d',
      'Before, in three illustrated rooms: a waiter taking every order on a notepad; two kitchens reading one rail of paper slips; a cashier adding up bills by hand while a guest waits.',
      'The turn: \u201cSo I designed and built them one system\u201d, for the guest, the kitchen and the counter.',
      'After, in the same three rooms: guests order from their own phone and the waiter brings the food; each kitchen sees its dishes on a screen; the bill is already added up and prints at the counter. The screens in these scenes are real captures.',
      'Six more staff tools as a wall of real screens, then the closing card: \u201cFrom paper to one system.\u201d',
    ],
  },
  {
    key: 'guests',
    number: '02',
    name: 'For guests',
    title: 'Kadhamba\u2019s Kitchen — the guest\u2019s side',
    blurb: 'The whole ordering experience, on a phone.',
    ...filmFiles('guests'),
    length: '0:37',
    duration: 'PT37S',
    outline: [
      'Title: \u201cOrder from your own phone.\u201d',
      'A guest scans the card on the table and the menu opens.',
      'They browse the biryani section, choose a portion and add it.',
      'They switch to Lovelaban\u2019s desserts, the second kitchen, and add one to the same cart.',
      'One order is placed for both kitchens.',
      'The tracking screen moves through received, preparing, ready and served.',
    ],
  },
  {
    key: 'restaurant',
    number: '03',
    name: 'For the restaurant',
    title: 'Kadhamba\u2019s Kitchen — the staff\u2019s side',
    blurb: 'Every tool the staff use, one after another.',
    ...filmFiles('restaurant'),
    length: '0:54',
    duration: 'PT54S',
    outline: [
      'Title: \u201cEvery tool the staff use.\u201d',
      'Fourteen real screens, each named with who uses it: the live orders board, the kitchen display, the captain\u2019s view, counter orders, the billing board, the bill, payments and the printed bill.',
      'Then the manager\u2019s tools: menu, tables and QR codes, customers, stock, staff roles with the audit log, and the overview.',
      'The closing card: \u201cOne system, front to back.\u201d',
    ],
  },
];

/** The lead film: the one shown first, and on the home page. */
export const film = films[0];

export const filmNote =
  'Three short films. Every screen in them is a capture of the running application with demo data; the people are illustrations. Original score.';

export const meta = [
  { label: 'Role', value: 'Product design, full-stack development' },
  { label: 'Client', value: 'Kadhamba\u2019s Kitchen and Lovelaban' },
  { label: 'Location', value: 'Hyderabad, India' },
  { label: 'Timeline', value: 'First commit October 2026. In service since November 2026.' },
];

export const facts = [
  { value: '2', label: 'brands in one menu and one cart' },
  { value: '3', label: 'applications from one codebase' },
  { value: '4', label: 'kitchen stations, each with its own view' },
  { value: '31', label: 'days from first commit to first order in the restaurant' },
];

export const intro =
  'Kadhamba\u2019s Kitchen and Lovelaban are two food brands served at the same tables. They were running service on paper. I designed and built the system they run on now: guests scan a code and order from both kitchens in one cart, each kitchen sees its own dishes on a screen, and the floor, the kitchen and the billing counter all work from the same live order.';

export const problem = {
  lead: 'A restaurant with two kitchens, and no system between them.',
  body: [
    'Service ran on paper: an order written on a pad at the table, carried to the kitchen, read by two kitchens looking for their own dishes, and a bill added up at the counter from the slips.',
    'Each of those steps is a copy of the order, made by hand. The more kitchens share a table, the more copies there are to disagree with each other.',
  ],
  handoffs: [
    { title: 'Order pad', note: 'Written at the table' },
    { title: 'Paper slips', note: 'Walked to the kitchen' },
    { title: 'Two kitchens', note: 'Sharing one rail of slips' },
    { title: 'Bill', note: 'Added up by hand at the counter' },
  ],
};

export const vision = {
  lead: 'One system, from the table to the kitchen to the bill.',
  principles: [
    {
      title: 'Nothing to install',
      note: 'The code on the table opens the menu in the browser. A guest gives a name and a mobile number, and is ordering.',
    },
    {
      title: 'One order, however many kitchens',
      note: 'Both brands sit in one menu and one cart. The split between kitchens is the system\u2019s job, not the guest\u2019s.',
    },
    {
      title: 'Every screen hears the change',
      note: 'The staff board, each kitchen station and the guest\u2019s phone are views of the same order, updated as it moves.',
    },
  ],
};

export type Screen = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

const phone = (name: string, alt: string): Screen => ({ src: `${dir}/${name}.webp`, alt, width: 780, height: 1688 });
const desk = (name: string, alt: string): Screen => ({ src: `${dir}/${name}.webp`, alt, width: 2160, height: 1350 });

/** The guest's side, in the order a guest meets it. */
export const guestJourney: { title: string; note: string; screen: Screen }[] = [
  {
    title: 'Scan',
    note: 'A printed card on each table. Its code is an unguessable link that the server checks before anything loads; reprinting a card signs out whoever was using the old one.',
    screen: { src: `${dir}/table-qr-card.webp`, alt: 'Printed table card with a QR code for Table 04', width: 792, height: 1206 },
  },
  {
    title: 'Sit down',
    note: 'A name and a mobile number, so staff know whose order it is. No password and no download.',
    screen: phone('guest-welcome', 'Welcome screen asking for a name and mobile number at Table 04'),
  },
  {
    title: 'Browse',
    note: 'Eight sections and one search across both brands. Nobody has to choose a restaurant before choosing a dish.',
    screen: phone('guest-menu', 'Menu home showing food categories with photographs'),
  },
  {
    title: 'Customise',
    note: 'Portions, add-ons, spice level and a note for the kitchen, priced as the guest chooses.',
    screen: phone('guest-customise', 'Dish sheet for chicken dum biryani with portion options'),
  },
  {
    title: 'Switch kitchens',
    note: 'Lovelaban\u2019s desserts carry their own blue identity. The cart underneath is the same one.',
    screen: phone('guest-lovelaban', 'Lovelaban Egyptian desserts menu in its blue theme'),
  },
  {
    title: 'One order',
    note: 'The cart groups dishes by brand and checks out once. The server works out the price again from the menu; the total on the phone is only a preview.',
    screen: phone('guest-cart', 'Cart holding one dish from each brand with a single bill summary'),
  },
  {
    title: 'Follow it',
    note: 'After ordering, the page tracks each dish on its own: received, accepted, preparing, ready, served.',
    screen: phone('guest-tracking-preparing', 'Order tracking page showing both dishes being prepared'),
  },
  {
    title: 'Ready',
    note: 'When the kitchen marks a dish ready, the guest\u2019s phone says so without being touched.',
    screen: phone('guest-tracking-ready', 'Order tracking page showing the order ready to serve'),
  },
];

/** The staff side: one screen per job. */
export const staffScreens: { title: string; kicker: string; note: string; screen: Screen }[] = [
  {
    kicker: 'Orders board',
    title: 'What needs a person, first',
    note: 'New orders arrive at the top under \u201cNeeds attention\u201d, with the table, the guest and both brands\u2019 dishes on one ticket. Everything already moving sits below.',
    screen: desk('staff-orders-board', 'Staff orders board with a new order for Table 04 under Needs attention'),
  },
  {
    kicker: 'Kitchen display',
    title: 'A view per station',
    note: 'Each dish is routed to its station. A cook starts and finishes individual lines, and a station login sees only its own lines: no totals, no customer details.',
    screen: desk('staff-kitchen-display', 'Kitchen display with tickets by table and a Ready for pickup column'),
  },
  {
    kicker: 'Captain',
    title: 'What is ready to carry',
    note: 'The floor sees tables, not tickets: which dishes are ready, which are still cooking, and one action to mark them served.',
    screen: desk('staff-captain', 'Captain view listing tables with dishes ready to serve'),
  },
  {
    kicker: 'Billing',
    title: 'The bill that was never rebuilt',
    note: 'Every table\u2019s running bill comes from the orders themselves. Staff record how it was paid, split it across methods, apply a discount, or merge, split and move tables.',
    screen: desk('staff-billing', 'Billing board showing tables with running bills'),
  },
  {
    kicker: 'Overview',
    title: 'The room at a glance',
    note: 'Active orders, delays and escalations, with a running log of who did what.',
    screen: desk('staff-overview', 'Staff overview with active order counts and a staff activity log'),
  },
];

export const architecture = {
  lead: 'One codebase, one API, one live channel.',
  clients: [
    { title: 'Guest ordering', path: '/order', note: 'Installable web app' },
    { title: 'Staff dashboard', path: '/admin', note: 'Orders, captain, billing' },
    { title: 'Kitchen display', path: '/admin/kitchen', note: 'One view per station' },
  ],
  api: {
    title: 'FastAPI',
    note: 'SQLAlchemy 2 · Alembic',
    duties: ['Table sessions', 'Server-side pricing', 'Idempotent orders', 'Station routing'],
  },
  store: { title: 'PostgreSQL', note: 'Orders, bills, tables, menu, audit log' },
  channel: 'WebSockets carry every change back to the screens that care about it, with polling as the fallback.',
};

export const implementation = [
  {
    title: 'Frontend',
    stack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Zustand', 'TanStack Query'],
    points: [
      'Three applications — the public site, guest ordering and the staff dashboard — are built from one codebase and share its components and types.',
      'The cart lives in a small client store; everything the server owns is fetched and cached as server state, so a screen never holds its own copy of an order.',
      'One set of design tokens drives both identities. Lovelaban\u2019s blue is the same interface with a different theme class, not a second set of screens.',
      'The guest app installs to a home screen and staff devices can receive push alerts.',
    ],
  },
  {
    title: 'Backend',
    stack: ['FastAPI', 'Pydantic v2', 'SQLAlchemy 2', 'Alembic', 'PostgreSQL'],
    points: [
      'Money is stored as whole paise in integers, never as floating-point rupees.',
      'Orders move through explicit states, and each line of an order has its own: queued, preparing, ready, served.',
      'Seven staff roles, with station-level access enforced on the server for every response and for the live feed.',
      'Schema changes ship as migrations, and staff actions are recorded in an audit log.',
    ],
  },
];

export const quality = [
  { value: '556', label: 'backend tests' },
  { value: '34', label: 'frontend test files' },
  { value: '32', label: 'database migrations' },
  { value: '219', label: 'commits' },
];

/** One order, end to end. */
export const workflow = [
  {
    actor: 'Guest',
    title: 'Places the order',
    note: 'One request carries both brands\u2019 dishes and a key that makes it safe to retry.',
  },
  {
    actor: 'Server',
    title: 'Prices and routes it',
    note: 'Totals are recalculated from the menu, and each line is assigned to its kitchen station.',
  },
  {
    actor: 'Staff board',
    title: 'Shows it at once',
    note: 'The order appears under \u201cNeeds attention\u201d on every staff screen that is open.',
  },
  {
    actor: 'Kitchen',
    title: 'Cooks line by line',
    note: 'Each station sees its own dishes and marks them started, then ready.',
  },
  {
    actor: 'Guest\u2019s phone',
    title: 'Follows along',
    note: 'Every change is pushed to the order\u2019s own channel. The page is never reloaded.',
  },
  {
    actor: 'Captain and billing',
    title: 'Serve and settle',
    note: 'Ready dishes are carried and marked served; the bill is settled from the same order.',
  },
];

export const workflowProof =
  'Checked, not assumed: while capturing the screens on this page, the staff board, the kitchen display and the guest\u2019s phone each showed the change without being reloaded.';

export const challenges = [
  {
    problem: 'A double tap must not become two orders.',
    solution:
      'Every checkout carries an idempotency key, and the database refuses a second order with the same key for the same table session. A retry after a dropped connection cannot create a duplicate.',
  },
  {
    problem: 'A browser cannot be trusted with prices.',
    solution:
      'The cart\u2019s total is display only. At checkout the server prices every dish, option and add-on again from the menu, in integer paise, and that is the figure the bill uses.',
  },
  {
    problem: 'A code printed on a table is a public link.',
    solution:
      'Each table has an opaque identifier the server validates before the menu loads, and ordering happens inside a table session. Regenerating a code revokes the sessions opened with the old one. A guest\u2019s live channel is authorised by that session, and never by a token in the address.',
  },
  {
    problem: 'A cook needs their dishes, not the whole restaurant.',
    solution:
      'A station login receives station tickets rather than orders: the table, the time, the kitchen note and only its own lines. The rule is applied on the server to every response, the live feed and alerts.',
  },
  {
    problem: 'Restaurant Wi-Fi drops.',
    solution:
      'Live connections send a heartbeat and reconnect on their own, and each screen falls back to polling while a socket is down, so a missed message is a short delay rather than a missing order.',
  },
  {
    problem: 'Two people can touch the same bill at once.',
    solution:
      'Changes to a table and its bill are serialised with row-level locks, so a payment and a late order line cannot interleave into a wrong total.',
  },
];

/** What is live, what is built, and what is not part of the platform. */
export const scope = [
  {
    title: 'In service',
    status: 'live' as const,
    items: [
      'QR table ordering across both brands',
      'Customisation: portions, add-ons, spice, notes',
      'Mixed-brand cart and single checkout',
      'Live order tracking for guests',
      'Staff orders board and captain view',
      'Station-routed kitchen display',
      'Billing with split payments, discounts and table moves',
      'Staff roles and an audit log',
    ],
  },
  {
    title: 'Built, not yet released',
    status: 'in-development' as const,
    items: ['QR takeaway ordering', 'Reports and analytics catalogue'],
  },
  {
    title: 'Not part of the platform',
    status: 'concept' as const,
    items: [
      'Online payments. Staff record cash, UPI and card payments; no gateway is integrated.',
      'Delivery and aggregator integrations',
      'Loyalty',
      'Multiple outlets',
    ],
  },
];

/** Everything shown above, plus a few more states, for the gallery. */
export const gallery: Screen[] = [
  ...guestJourney.map((step) => step.screen),
  phone('guest-biryani', 'Biryani section of the menu with vegetarian, egg and non-veg tabs'),
  phone('guest-lovelaban-customise', 'Lovelaban dessert sheet with flavour options'),
  phone('guest-tracking-served', 'Order tracking page showing the order served'),
  ...staffScreens.map((item) => item.screen),
  desk('staff-kitchen-ready', 'Kitchen display with Table 04 in the Ready for pickup column'),
];
