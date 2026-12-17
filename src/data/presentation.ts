/* ============================================================================
   PROJECT PRESENTATION
   ----------------------------------------------------------------------------
   How each project is *shown*, kept separate from what each project *is*
   (content.ts). Nothing here is new content — every piece is an existing asset
   from the project's own folder, with its real pixel dimensions so frames can
   hold the artwork's true aspect ratio.

   The layouts exist because the work is not one format. A logo, a portrait
   poster, a 16:9 render and a 9:16 product reel forced into the same cropped
   rectangle would read as a database of thumbnails; letting each composition
   follow its material is what makes the gallery read as an exhibition.

     split   identity + digital: the mark beside the screen it lives on
     board   a brand board — one lead piece and two supporting applications
     stage   a single portrait object held on black, like a product on a plinth
     full    a cinematic, full-bleed render
     pair    two portrait pieces side by side
   ========================================================================== */

export type Piece = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** `contain` for artwork that must never be cropped (logos, posters). */
  fit?: 'cover' | 'contain';
  /** Mat behind a contained piece. */
  background?: string;
  position?: string;
  /** Crop in toward the subject, for renders with a small figure on a large
   *  empty stage. */
  zoom?: number;
};

export type ProjectPresentation = {
  layout: 'split' | 'board' | 'stage' | 'feature' | 'full' | 'pair';
  pieces: Piece[];
  /** Ground colour behind the composition. */
  tone: string;
  /** The one image that stands for the project where only one fits — the phone
   *  carousel, the archive, the start of the shared-element transition. */
  cover: Piece;
  /** Muted loop played on hover over piece `over`. */
  video?: { src: string; playbackRate?: number; over?: number };
  /** A light exposure lift for work rendered very dark, so it reads on screen
   *  as it does in the file — never a darkening. */
  lift?: string;
};

const kadhambas = {
  phone: {
    src: '/projects/kadhambas/guest-biryani.webp',
    alt: 'Kadhamba’s Kitchen guest menu on a phone',
    width: 780,
    height: 1688,
    position: 'center top',
  },
  board: {
    src: '/projects/kadhambas/staff-orders-board.webp',
    alt: 'Kadhamba’s Kitchen staff orders board',
    width: 2160,
    height: 1350,
    position: 'left top',
  },
  poster: {
    src: '/projects/kadhambas/kadhambas-film-poster.jpg',
    alt: 'Kadhamba’s Kitchen — a frame from the film: two guests ordering from a phone at their table',
    width: 1920,
    height: 1080,
    // In a tall crop, keep the table and the phone rather than the caption.
    position: '85% center',
  },
} satisfies Record<string, Piece>;

const youros = {
  login: { src: '/works/youros/login.jpg', alt: 'YourOS sign-in screen', width: 1280, height: 720 },
  overview: { src: '/works/youros/overview.jpg', alt: 'YourOS overview screen, on demo data', width: 1440, height: 900, position: 'left top' },
  project: { src: '/works/youros/project.jpg', alt: 'A YourOS project with its generated workflow, on demo data', width: 1440, height: 900, position: 'left top' },
} satisfies Record<string, Piece>;

const rakshield = {
  gate: { src: '/works/rakshield/view-gate.jpg', alt: 'RakShield, illustrated: someone lingering at the gate, outlined in red after 20 seconds in the zone', width: 1920, height: 1080 },
  parking: { src: '/works/rakshield/view-parking.jpg', alt: 'RakShield, illustrated: a parking row from above, four bays occupied and one vacant', width: 1920, height: 1080 },
  lobby: { src: '/works/rakshield/view-lobby.jpg', alt: 'RakShield, illustrated: two people in a lobby, one recognised as a resident and one marked unknown', width: 1920, height: 1080 },
} satisfies Record<string, Piece>;

const smartHome = {
  warm: { src: '/works/smart-home/light-warm.jpg', alt: 'Smart Home digital twin: the bedroom with its wall light on warm white', width: 1500, height: 887 },
  room: { src: '/works/smart-home/room-3d.jpg', alt: 'Smart Home digital twin: the whole room in 3D', width: 1100, height: 1002 },
  blue: { src: '/works/smart-home/light-blue.jpg', alt: 'Smart Home digital twin: the bedroom with its wall light set to blue', width: 1500, height: 887 },
} satisfies Record<string, Piece>;

const event3d = {
  cradle: { src: '/works/event-3d/cradle-evening.jpg', alt: 'Cradle ceremony lawn in 3D, evening lighting', width: 1920, height: 1080 },
  shed: { src: '/works/event-3d/shed-walkway.jpg', alt: 'PVC event shed interior in 3D, looking down the central walkway', width: 1920, height: 1080 },
  fair: { src: '/works/event-3d/fair-gate-a.jpg', alt: 'Kids’ Fair entrance gateway proposal in 3D', width: 1920, height: 1080 },
} satisfies Record<string, Piece>;

const crave = {
  logo: {
    src: '/works/crave-theory/crave-theory-logo.png',
    alt: 'Crave Theory logo',
    width: 3000,
    height: 3000,
  },
  site: {
    src: '/works/crave-theory/crave-theory-website-2.png',
    alt: 'Crave Theory website homepage',
    width: 1898,
    height: 868,
    position: 'left top',
  },
} satisfies Record<string, Piece>;

const nashta = {
  signage: {
    src: '/works/nashta-tiffins/nashta-tiffins-print.jpg',
    alt: 'Nashta Tiffins shop signage',
    width: 1280,
    height: 960,
  },
  logo: {
    src: '/works/nashta-tiffins/nashta-tiffins-logo.png',
    alt: 'Nashta Tiffins logo',
    width: 1600,
    height: 2000,
    fit: 'contain',
    background: '#ffffff',
  },
  menu: {
    src: '/works/nashta-tiffins/nashta-tiffins-packaging.png',
    alt: 'Nashta Tiffins printed menu',
    width: 512,
    height: 722,
    fit: 'contain',
    background: '#ffffff',
  },
} satisfies Record<string, Piece>;

const jersey: Piece = {
  src: '/works/jersey-showcase-reel/jersey-hero.png',
  alt: 'Mastergrade FC football jersey, 3D render',
  width: 2160,
  height: 3840,
  fit: 'contain',
  background: '#000000',
};

const fantasy: Piece = {
  src: '/works/fantasy-character-renders/tojo-character-render-1.png',
  alt: '3D fantasy character render for TojoTalks',
  width: 1920,
  height: 1080,
};

const interior: Piece = {
  src: '/works/interior-visualization/interior-render-2.png',
  alt: 'Photorealistic living and dining room render',
  width: 3840,
  height: 2705,
};

const ppr = {
  poster: {
    src: '/works/ppr-infra/ppr-infra-brand-poster.jpg',
    alt: 'PPR Infra brand poster',
    width: 3783,
    height: 5675,
    fit: 'contain',
  },
  logo: {
    src: '/works/ppr-infra/ppr-logo.jpg',
    alt: 'PPR Infra logo',
    width: 4800,
    height: 6000,
    fit: 'contain',
    background: '#ffffff',
  },
} satisfies Record<string, Piece>;

export const presentations: Record<string, ProjectPresentation> = {
  kadhambas: {
    layout: 'split',
    // The application's own deep teal, so the screens sit on their native ground.
    tone: '#052c2c',
    pieces: [kadhambas.phone, kadhambas.board],
    cover: kadhambas.poster,
  },
  youros: {
    layout: 'board',
    tone: '#0c0c0e',
    pieces: [youros.login, youros.overview, youros.project],
    cover: youros.login,
  },
  rakshield: {
    layout: 'board',
    tone: '#07132b',
    pieces: [rakshield.gate, rakshield.parking, rakshield.lobby],
    cover: rakshield.gate,
  },
  'smart-home': {
    layout: 'board',
    tone: '#0b1220',
    pieces: [smartHome.warm, smartHome.room, smartHome.blue],
    cover: smartHome.warm,
  },
  'event-3d': {
    layout: 'board',
    tone: '#101014',
    pieces: [event3d.cradle, event3d.shed, event3d.fair],
    cover: event3d.cradle,
  },
  'crave-theory': {
    layout: 'split',
    // Sampled from the logo artwork's own ground, so the mark's square
    // dissolves into the panel instead of sitting on it as a second tone.
    tone: '#331316',
    pieces: [crave.logo, crave.site],
    cover: crave.logo,
  },
  'nashta-tiffins': {
    layout: 'board',
    tone: '#e7e4de',
    pieces: [nashta.signage, nashta.logo, nashta.menu],
    cover: nashta.signage,
  },
  'jersey-showcase-reel': {
    layout: 'stage',
    tone: '#000000',
    pieces: [jersey],
    cover: jersey,
    video: { src: '/works/jersey-showcase-reel/jersey-reveal-1.mp4', over: 0 },
  },
  'fantasy-character-renders': {
    // Featured rather than full-bleed: the figure is small on a wide dark
    // stage, so the frame narrows to about half the viewport and crops in.
    layout: 'feature',
    tone: '#050505',
    pieces: [{ ...fantasy, zoom: 1.18, position: 'center 42%' }],
    cover: fantasy,
    lift: 'brightness(1.1) contrast(1.03)',
    // The case study plays the turntable at quarter speed; the preview matches.
    video: {
      src: '/works/fantasy-character-renders/tojo-character-turntable.mp4',
      playbackRate: 0.25,
      over: 0,
    },
  },
  'interior-visualization': {
    layout: 'full',
    tone: '#1b1815',
    pieces: [interior],
    cover: interior,
  },
  'ppr-infra': {
    layout: 'pair',
    tone: '#111111',
    pieces: [ppr.poster, ppr.logo],
    cover: ppr.poster,
  },
};

export function presentationFor(slug: string): ProjectPresentation {
  return presentations[slug];
}

/** Intrinsic size of every gallery asset, so the case-study gallery can give
 *  each piece its true aspect ratio instead of cropping it into a fixed tile. */
export const mediaSize: Record<string, { width: number; height: number }> = {
  '/works/event-3d/cradle-aerial.jpg': { width: 1920, height: 1080 },
  '/works/event-3d/cradle-cradle.jpg': { width: 1920, height: 1080 },
  '/works/event-3d/cradle-evening.jpg': { width: 1920, height: 1080 },
  '/works/event-3d/cradle-flute.jpg': { width: 1920, height: 1080 },
  '/works/event-3d/fair-gate-a.jpg': { width: 1920, height: 1080 },
  '/works/event-3d/fair-gate-night.jpg': { width: 1920, height: 1080 },
  '/works/event-3d/fair-hall.jpg': { width: 1920, height: 1080 },
  '/works/event-3d/fair-plaza.jpg': { width: 1920, height: 1080 },
  '/works/event-3d/naredco-expo.jpg': { width: 1600, height: 900 },
  '/works/event-3d/naredco-gate.jpg': { width: 1600, height: 900 },
  '/works/event-3d/naredco-phone.jpg': { width: 780, height: 1688 },
  '/works/event-3d/shed-plan-labelled.jpg': { width: 1920, height: 1080 },
  '/works/event-3d/shed-stage.jpg': { width: 1920, height: 1080 },
  '/works/event-3d/shed-walkway.jpg': { width: 1920, height: 1080 },
  '/works/smart-home/cut-tv.jpg': { width: 1366, height: 1024 },
  '/works/smart-home/ipad-light.jpg': { width: 1920, height: 1439 },
  '/works/smart-home/light-blue.jpg': { width: 1500, height: 887 },
  '/works/smart-home/light-warm.jpg': { width: 1500, height: 887 },
  '/works/smart-home/projector.jpg': { width: 1500, height: 887 },
  '/works/smart-home/room-3d.jpg': { width: 1100, height: 1002 },
  '/works/smart-home/room-labels.jpg': { width: 1100, height: 1002 },
  '/works/smart-home/room-plan.jpg': { width: 1100, height: 1002 },
  '/works/smart-home/sun-midday.jpg': { width: 1500, height: 887 },
  '/works/rakshield/view-gate.jpg': { width: 1920, height: 1080 },
  '/works/rakshield/view-lobby.jpg': { width: 1920, height: 1080 },
  '/works/rakshield/view-parking.jpg': { width: 1920, height: 1080 },
  '/works/youros/announcements.jpg': { width: 1440, height: 900 },
  '/works/youros/daily.jpg': { width: 1440, height: 900 },
  '/works/youros/login.jpg': { width: 1280, height: 720 },
  '/works/youros/messages.jpg': { width: 1440, height: 900 },
  '/works/youros/overview.jpg': { width: 1440, height: 900 },
  '/works/youros/project.jpg': { width: 1440, height: 900 },
  '/works/youros/projects.jpg': { width: 1440, height: 900 },
  '/works/youros/references.jpg': { width: 1440, height: 900 },
  '/works/youros/team.jpg': { width: 1440, height: 900 },
  '/works/smart-home/live-light.mp4': { width: 528, height: 944 },
  '/works/crave-theory/crave-theory-logo.png': { width: 3000, height: 3000 },
  '/works/crave-theory/crave-theory-website-1.png': { width: 1918, height: 867 },
  '/works/crave-theory/crave-theory-website-2.png': { width: 1898, height: 868 },
  '/works/interior-visualization/interior-render-1.png': { width: 3840, height: 2160 },
  '/works/interior-visualization/interior-render-2.png': { width: 3840, height: 2705 },
  '/works/interior-visualization/interior-render-3.png': { width: 3840, height: 2160 },
  '/works/interior-visualization/interior-render-4.png': { width: 3840, height: 2702 },
  '/works/nashta-tiffins/nashta-tiffins-logo.png': { width: 1600, height: 2000 },
  '/works/nashta-tiffins/nashta-tiffins-packaging.png': { width: 512, height: 722 },
  '/works/nashta-tiffins/nashta-tiffins-print.jpg': { width: 1280, height: 960 },
  '/works/nashta-tiffins/nashta-3d-reveal.mp4': { width: 3024, height: 4032 },
  '/works/fantasy-character-renders/tojo-character-turntable.mp4': { width: 1920, height: 1080 },
  '/works/fantasy-character-renders/tojo-character-render-1.png': { width: 1920, height: 1080 },
  '/works/fantasy-character-renders/tojo-character-render-2.png': { width: 1920, height: 1080 },
  '/works/jersey-showcase-reel/jersey-hero.png': { width: 2160, height: 3840 },
  '/works/jersey-showcase-reel/jersey-reveal-1.mp4': { width: 1080, height: 1920 },
  '/works/jersey-showcase-reel/jersey-reveal-2.mp4': { width: 1080, height: 1920 },
  '/works/jersey-showcase-reel/jersey-reveal-4.mp4': { width: 1080, height: 1920 },
  '/works/ppr-infra/ppr-logo.jpg': { width: 4800, height: 6000 },
  '/works/ppr-infra/ppr-infra-brand-poster.jpg': { width: 3783, height: 5675 },
};

/**
 * Which gallery pieces punctuate a case study between its chapters — a wide
 * image after the overview, a detail after the thinking. Everything else in the
 * gallery (bar the hero) is saved for "The Final". Curated per project so each
 * beat gets the piece that suits it: a landscape for the wide slot, something
 * smaller or portrait for the detail.
 */
const STORY: Record<string, { wide?: string; detail?: string }> = {
  youros: { wide: '/works/youros/projects.jpg' },
  rakshield: { wide: '/works/rakshield/view-parking.jpg', detail: '/works/rakshield/view-lobby.jpg' },
  'smart-home': { wide: '/works/smart-home/sun-midday.jpg', detail: '/works/smart-home/live-light.mp4' },
  'event-3d': { wide: '/works/event-3d/shed-walkway.jpg', detail: '/works/event-3d/naredco-phone.jpg' },
  'crave-theory': { wide: '/works/crave-theory/crave-theory-website-2.png' },
  'interior-visualization': {
    wide: '/works/interior-visualization/interior-render-1.png',
    detail: '/works/interior-visualization/interior-render-3.png',
  },
  'nashta-tiffins': {
    wide: '/works/nashta-tiffins/nashta-tiffins-print.jpg',
    detail: '/works/nashta-tiffins/nashta-tiffins-packaging.png',
  },
  'fantasy-character-renders': { wide: '/works/fantasy-character-renders/tojo-character-render-1.png' },
  'jersey-showcase-reel': { detail: '/works/jersey-showcase-reel/jersey-reveal-1.mp4' },
  'ppr-infra': {},
};

export function storyFor(slug: string): { wide?: string; detail?: string } {
  return STORY[slug] ?? {};
}
