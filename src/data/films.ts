/* One short film per project, rendered from code in the film project that
   sits beside this site (kadhambas-film/src/projects). Kadhamba’s Kitchen has
   its own three films in data/kadhambas.ts.

   Files live in /public/works/<slug>/ as film-1080p.mp4, film-720p.mp4 and
   film-poster.jpg; the player loads only the poster until play is pressed. */

export type ProjectFilm = {
  poster: string;
  hd: string;
  sd: string;
  /** "0:44", printed on the poster. */
  length: string;
  /** ISO 8601, for the page's structured data. */
  duration: string;
  /** One line on what the film shows. */
  outline: string;
  /** What the film is made from, when it is not the project's own renders. */
  madeFrom?: string;
};

const film = (slug: string, seconds: number, outline: string, madeFrom?: string): ProjectFilm => ({
  poster: `/works/${slug}/film-poster.jpg`,
  hd: `/works/${slug}/film-1080p.mp4`,
  sd: `/works/${slug}/film-720p.mp4`,
  length: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
  duration: `PT${seconds}S`,
  outline,
  madeFrom,
});

export const projectFilms: Record<string, ProjectFilm> = {
  'smart-home': film('smart-home', 44, 'A bedroom rebuilt from a LiDAR scan, mirrored live, and the real room following it.'),
  'event-3d': film('event-3d', 51, 'Four venues in turn: the cradle ceremony, the event shed, the NAREDCO show and the Kids’ Fair proposal.'),
  'youros': film('youros', 44, 'From the sign-in screen through projects, the studio’s daily tools and the phone, to the white-label product.'),
  'rakshield': film(
    'rakshield',
    62,
    'How it works, acted out: a zone drawn at the gate, someone who lingers, a car into its bay, a gate left open, a face it knows and one it doesn’t, and the alert that follows.',
    'drawn people, cars and camera views; none of it is footage',
  ),
  'crave-theory': film('crave-theory', 18, 'The mark, its two colours and the website that carries them.'),
  'nashta-tiffins': film('nashta-tiffins', 27, 'The mark, the printed menu and the signboard at the outlet.'),
  'jersey-showcase-reel': film('jersey-showcase-reel', 20, 'The jersey as a still render, then the four reveal clips made for the launch.'),
  'fantasy-character-renders': film('fantasy-character-renders', 19, 'The character from front and back, then in motion.'),
  'interior-visualization': film('interior-visualization', 24, 'Four rooms of the home, as the client first saw them.'),
  'ppr-infra': film('ppr-infra', 18, 'The mark, its colours and the brand poster.'),
};

export const filmFor = (slug: string): ProjectFilm | undefined => projectFilms[slug];
