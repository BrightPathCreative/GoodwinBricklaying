/**
 * Project / portfolio data for the /projects gallery.
 * Image paths point at the curated set under public/images/. Alt text follows
 * the conventions in docs/seo.md. No claims beyond docs/brief.md.
 */

export type ProjectCategory =
  | "Heritage"
  | "Architectural"
  | "Chimneys"
  | "Structural"
  | "Tuck Pointing";

export type FeaturedProject = {
  title: string;
  location: string;
  category: string;
  blurb: string;
  /** Extra sentence(s), taken only from copy already published on the site. */
  details?: string;
  /** The matching service page. */
  serviceHref: string;
  /** Short service name for the "More on ..." link. */
  serviceLabel: string;
  /** Optional button, shown in place of the "More on ..." link. */
  cta?: { label: string; href: string };
  /**
   * TODO: ASK SARA: facts still missing for this project. Not shown on the
   * page; once answered, add them to `details` and delete this field.
   */
  askSara?: string;
  image: string;
  alt: string;
};

export type GalleryImage = {
  src: string;
  alt: string;
  category: ProjectCategory;
};

/** Landmark and signature work, shown as large editorial rows. */
export const featuredProjects: ReadonlyArray<FeaturedProject> = [
  {
    title: "Fitzroy Vaulted Brick Tunnel",
    serviceHref: "/services/architectural",
    serviceLabel: "architectural masonry",
    askSara:
      "what the client needed (the problem), and the finished result, for this project",
    location: "Fitzroy",
    category: "Architectural Masonry",
    blurb:
      "A sweeping barrel-vaulted brick tunnel with every course set by hand to hold a true curve, where structural engineering meets fine craft.",
    image: "/images/hero-fitzroy-brick-arch-tunnel-melbourne.jpg",
    alt: "Vaulted brick archway and tunnel by Goodwin Bricklaying, Fitzroy Melbourne",
  },
  {
    title: "Cairo Flats Heritage Wall",
    details:
      "The finished wall was unveiled to the Fitzroy community, preserving the last surviving feature of Uxbridge House.",
    serviceHref: "/services/heritage",
    serviceLabel: "heritage restoration",
    cta: {
      label: "See the full story",
      href: "/services/heritage#heritage-cairo",
    },
    location: "Fitzroy",
    category: "Heritage & Restoration",
    blurb:
      "The heritage-listed boundary wall along Hanover Street, opposite the Royal Exhibition Building, is more than 150 years old. It was carefully deconstructed, given new footings and drainage, then historically reconstructed brick by brick under expert heritage guidance across an eight-month project.",
    image:
      "/images/heritage-restoration/cairo-flats-wall/photo-2026-05-23-10-34-26.jpg",
    alt: "Restored heritage garden wall with capped pier by Goodwin Bricklaying, Fitzroy Melbourne",
  },
  {
    title: "Highett Gasworks Chimney",
    serviceHref: "/services/chimneys",
    serviceLabel: "chimney restoration",
    cta: { label: "See our chimney work", href: "/services/chimneys" },
    askSara:
      "the condition of the chimney before work started, and the outcome for the client",
    location: "Highett",
    category: "Chimneys & Restoration",
    blurb:
      "Full restoration of the 27-metre heritage gasworks chimney, with a rebuilt crown and red-brick repairs carried out at height on a landmark structure.",
    image:
      "/images/chimneys-fireplaces/highett-gasworks/goodwin-bricklaying-highett-gasworks-chimney-completed-restoration-red-brick.jpg",
    alt: "Restored 27-metre heritage gasworks brick chimney stack Melbourne by Goodwin Bricklaying",
  },
  {
    title: "Prahran Park Curved Wall",
    serviceHref: "/services/architectural",
    serviceLabel: "architectural masonry",
    askSara: "what the council needed (the problem), and the result",
    location: "Prahran",
    category: "Architectural Masonry",
    blurb:
      "A serpentine brick retaining wall and bench seating for a council park, with curved masonry faced in warm brick and finished with timber.",
    image:
      "/images/architectural-masonry/prahran-park/goodwin-bricklaying-architectural-curved-brick-retaining-wall-prahran-council-park-completed.jpg",
    alt: "Completed curved brick retaining wall with timber bench seating by Goodwin Bricklaying, Prahran Melbourne",
  },
  {
    title: "Commercial Blockwork Development",
    serviceHref: "/services/structural-commercial",
    serviceLabel: "structural and commercial masonry",
    askSara:
      "the suburb, plus the problem and the result for this development (or confirm it should stay unnamed)",
    location: "Melbourne",
    category: "Structural & Commercial",
    blurb:
      "Structural and curved blockwork for a multi-storey development, reinforced, waterproofed, and built to engineering specification on a live site.",
    image:
      "/images/structural-commercial/goodwin-bricklaying-commercial-blockwork-curved-walls-multi-storey-development.jpg",
    alt: "Curved structural blockwork walls under construction at a multi-storey Melbourne development by Goodwin Bricklaying",
  },
  {
    title: "Heritage Repointing & Tuck Pointing",
    serviceHref: "/services/tuck-pointing",
    serviceLabel: "tuck pointing",
    askSara:
      "the suburb, plus the problem and the result for this repointing job",
    location: "Inner Melbourne",
    category: "Tuck Pointing",
    blurb:
      "Period-accurate repointing on weathered heritage brickwork, raked out by hand and finished to the original mortar profile.",
    image: "/images/tuck-pointing/pointing-styles/goodwin-bricklaying-rolled-joint-pointing-joint-detail.jpg",
    alt: "Rolled mortar joint finished by hand on weathered heritage brickwork, Goodwin Bricklaying Melbourne",
  },
];

/** Filter order for the gallery. "All" first. */
export const galleryFilters = [
  "All",
  "Heritage",
  "Architectural",
  "Chimneys",
  "Structural",
  "Tuck Pointing",
] as const;

/** Curated gallery grid, grouped by category for the on-page filter. */
export const galleryImages: ReadonlyArray<GalleryImage> = [
  // --- Heritage & Restoration ---
  {
    src: "/images/heritage-restoration/cairo-flats-wall/photo-2026-05-23-10-34-26-1.jpg",
    alt: "Restored heritage boundary wall along Hanover Street with the Cairo flats behind, by Goodwin Bricklaying, Fitzroy Melbourne",
    category: "Heritage",
  },
  {
    src: "/images/heritage-restoration/cairo-flats-wall/photo-2026-05-23-10-34-28.jpg",
    alt: "Rebuilt heritage brick pier with stone capping on the corner of Hanover Street by Goodwin Bricklaying, Fitzroy Melbourne",
    category: "Heritage",
  },
  {
    src: "/images/heritage-restoration/renovation/photo-2026-05-23-10-19-36.jpg",
    alt: "Heritage brickwork restoration on a period weatherboard home by Goodwin Bricklaying, Melbourne",
    category: "Heritage",
  },
  {
    src: "/images/heritage-restoration/remedial/photo-2026-05-23-10-12-26-1.jpg",
    alt: "Restored heritage red-brick garden wall with curved end by Goodwin Bricklaying, Melbourne",
    category: "Heritage",
  },
  {
    src: "/images/heritage-restoration/remedial/photo-2026-05-23-10-12-23.jpg",
    alt: "Heritage masonry remedial work detail by Goodwin Bricklaying, Melbourne",
    category: "Heritage",
  },
  // --- Architectural Masonry ---
  {
    src: "/images/architectural-masonry/herringbone/goodwin-bricklaying-herringbone-brick-pattern-completed-interior-feature-wall.jpg",
    alt: "Reclaimed brick herringbone feature wall by Goodwin Bricklaying, Melbourne",
    category: "Architectural",
  },
  {
    src: "/images/architectural-masonry/dental-pattern/goodwin-bricklaying-dental-brick-pattern-modern-residential-facade-street-view.jpg",
    alt: "Dentil brick pattern facade on a contemporary home by Goodwin Bricklaying, Melbourne",
    category: "Architectural",
  },
  {
    src: "/images/architectural-masonry/hit-and-miss/goodwin-bricklaying-hit-and-miss-decorative-brick-screen-wall-melbourne.jpg",
    alt: "Hit-and-miss decorative brick screen wall by Goodwin Bricklaying, Melbourne",
    category: "Architectural",
  },
  {
    src: "/images/architectural-masonry/vaulted-ceiling-fitzroy/photo-2026-05-23-09-56-32.jpg",
    alt: "Vaulted brick ceiling detail by Goodwin Bricklaying, Fitzroy Melbourne",
    category: "Architectural",
  },
  {
    src: "/images/architectural-masonry/prahran-park/goodwin-bricklaying-architectural-masonry-curved-wall-timber-seating-prahran-park.jpg",
    alt: "Curved architectural brick wall with timber seating by Goodwin Bricklaying, Prahran Melbourne",
    category: "Architectural",
  },
  // --- Chimneys & Fireplaces ---
  {
    src: "/images/chimneys-fireplaces/collingwood-chimney/goodwin-bricklaying-collingwood-40-metre-chimney-stack-full-height-ground-view.jpg",
    alt: "40-metre heritage brick chimney stack restoration Melbourne by Goodwin Bricklaying, Collingwood",
    category: "Chimneys",
  },
  {
    src: "/images/chimneys-fireplaces/collingwood-chimney/goodwin-bricklaying-collingwood-40-metre-chimney-crown-aerial-drone-view.jpg",
    alt: "Chimney stack crown restoration aerial view Melbourne by Goodwin Bricklaying, Collingwood",
    category: "Chimneys",
  },
  {
    src: "/images/chimneys-fireplaces/brunswick-licorice-factory/goodwin-bricklaying-brunswick-licorice-factory-chimney-restoration-new-brickwork-corbelling.jpg",
    alt: "Heritage chimney crown rebuild with corbelled brickwork Melbourne by Goodwin Bricklaying, Brunswick",
    category: "Chimneys",
  },
  {
    src: "/images/chimneys-fireplaces/brunswick-licorice-factory/goodwin-bricklaying-brunswick-licorice-factory-chimney-restored-octagonal-stack-full-height.jpg",
    alt: "Restored octagonal heritage brick chimney stack by Goodwin Bricklaying, Brunswick Melbourne",
    category: "Chimneys",
  },
  {
    src: "/images/chimneys-fireplaces/brunswick-licorice-factory/goodwin-bricklaying-brunswick-licorice-factory-chimney-crown-rebuild-through-scaffolding.jpg",
    alt: "Heritage chimney crown rebuild seen through scaffolding by Goodwin Bricklaying, Brunswick Melbourne",
    category: "Chimneys",
  },
  {
    src: "/images/chimneys-fireplaces/brunswick-licorice-factory/goodwin-bricklaying-brunswick-licorice-factory-chimney-crown-corbelling-under-capping-blue-sky.jpg",
    alt: "Corbelled brick courses beneath a rebuilt chimney capping by Goodwin Bricklaying, Brunswick Melbourne",
    category: "Chimneys",
  },
  {
    src: "/images/chimneys-fireplaces/highett-gasworks/goodwin-bricklaying-highett-gasworks-chimney-full-scaffolding-during-restoration.jpg",
    alt: "Heritage gasworks chimney restoration under full scaffolding Melbourne by Goodwin Bricklaying, Highett",
    category: "Chimneys",
  },
  // --- Structural & Commercial ---
  {
    src: "/images/structural-commercial/goodwin-bricklaying-commercial-blockwork-retaining-walls-construction-site-melbourne.jpg",
    alt: "Commercial blockwork retaining walls on a construction site by Goodwin Bricklaying, Melbourne",
    category: "Structural",
  },
  {
    src: "/images/structural-commercial/goodwin-bricklaying-commercial-curved-blockwork-basement-parking-construction.jpg",
    alt: "Curved commercial blockwork to a basement car park by Goodwin Bricklaying, Melbourne",
    category: "Structural",
  },
  {
    src: "/images/structural-commercial/goodwin-bricklaying-commercial-rendered-blockwork-planter-wall-waterproofed.jpg",
    alt: "Rendered and waterproofed commercial blockwork planter wall by Goodwin Bricklaying, Melbourne",
    category: "Structural",
  },
  {
    src: "/images/structural-commercial/goodwin-bricklaying-commercial-geometric-blockwork-walls-aerial-view-construction.jpg",
    alt: "Geometric commercial blockwork walls aerial view by Goodwin Bricklaying, Melbourne",
    category: "Structural",
  },
  // --- Tuck Pointing ---
  {
    src: "/images/tuck-pointing/pointing-styles/goodwin-bricklaying-tuck-pointing-joint-detail.jpg",
    alt: "Traditional tuck pointing detail, a fine lime ribbon set into coloured base mortar, Goodwin Bricklaying Melbourne",
    category: "Tuck Pointing",
  },
  {
    src: "/images/tuck-pointing/pointing-styles/goodwin-bricklaying-tuck-pointing-brick-pier.jpg",
    alt: "Sample brick pier finished in traditional tuck pointing, Goodwin Bricklaying Melbourne",
    category: "Tuck Pointing",
  },
  {
    src: "/images/tuck-pointing/pointing-styles/goodwin-bricklaying-ribbon-pointing-joint-detail.jpg",
    alt: "Ribbon pointing detail, a raised band of mortar standing proud of dark heritage brick, Goodwin Bricklaying Melbourne",
    category: "Tuck Pointing",
  },
  {
    src: "/images/tuck-pointing/pointing-styles/goodwin-bricklaying-ribbon-pointing-brick-pier.jpg",
    alt: "Sample brick pier finished in ribbon pointing with a Goodwin stamped brick, Goodwin Bricklaying Melbourne",
    category: "Tuck Pointing",
  },
  {
    src: "/images/tuck-pointing/pointing-styles/goodwin-bricklaying-penny-rolled-pointing-joint-detail.jpg",
    alt: "Penny rolled pointing detail, a fine groove run between two rounded mortar shoulders, Goodwin Bricklaying Melbourne",
    category: "Tuck Pointing",
  },
  {
    src: "/images/tuck-pointing/pointing-styles/goodwin-bricklaying-weather-struck-pointing-joint-detail.jpg",
    alt: "Weather struck mortar joint angled to shed water off heritage brickwork, Goodwin Bricklaying Melbourne",
    category: "Tuck Pointing",
  },
  {
    src: "/images/tuck-pointing/pointing-styles/goodwin-bricklaying-raked-jointing-joint-detail.jpg",
    alt: "Raked jointing recessed to a set depth, throwing a deep shadow line across brickwork, Goodwin Bricklaying Melbourne",
    category: "Tuck Pointing",
  },
  {
    src: "/images/tuck-pointing/pointing-styles/goodwin-bricklaying-flush-recessed-lime-pointing-joint-detail.jpg",
    alt: "Flush lime pointing finished level with the brick face on heritage brickwork, Goodwin Bricklaying Melbourne",
    category: "Tuck Pointing",
  },
];
