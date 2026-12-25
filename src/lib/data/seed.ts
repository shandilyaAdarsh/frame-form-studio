import type { StudioStore } from "@/types/studio";

const NOW = "2026-02-01T10:00:00.000Z";

/**
 * Conceptual studio dataset for FRAME / FORM.
 * All projects below are explicitly flagged `is_conceptual: true` and are
 * original studio explorations — never presented as real client commissions,
 * awards, testimonials, or measured campaign outcomes.
 */
export const SEED_STORE: StudioStore = {
  site_settings: {
    id: "primary",
    brand_name: "FRAME / FORM",
    tagline: "Ideas Deserve Impact.",
    hero_headline: "WE MAKE IDEAS IMPOSSIBLE TO IGNORE.",
    hero_subcopy:
      "Strategy, design, film and digital experiences for brands ready to move culture forward.",
    manifesto_headline:
      "GOOD DESIGN GETS ATTENTION. GREAT IDEAS MAKE IT MATTER.",
    studio_headline: "WE BELIEVE THE DETAILS ARE THE DIFFERENCE.",
    contact_headline: "HAVE SOMETHING WORTH MAKING?",
    contact_email: "hello@frameandform.example",
    availability_label: "OPEN FOR SELECT COMMISSIONS — 2026",
    updated_at: NOW,
  },
  projects: [
    {
      id: "proj-monolith-audio",
      slug: "monolith-audio",
      title: "MONOLITH AUDIO",
      category: "Brand & Identity / Product Storytelling",
      year: 2026,
      short_description:
        "Acoustic architecture translated into a restrained visual identity, industrial film language, and flagship listening experience.",
      is_conceptual: true,
      featured: true,
      published: true,
      sort_order: 1,
      layout_variant: "full-cinematic",
      cover_image: "/images/monolith-hero.jpg",
      cover_alt:
        "Symmetrical brutalist concrete corridor illuminated by overhead architectural light bar with lone silhouette",
      accent_label: "CONCEPT 01",
      intro:
        "Monolith Audio is an internal conceptual study exploring how reference-grade industrial sound hardware can shed nostalgic hi-fi clichés in favor of calm architectural restraint. The identity treats sound pressure, mass, and silence as equal graphic materials.",
      challenge:
        "High-end audio products often rely on dense technical spec sheets and dark metallic renders that blur together. The challenge was to articulate precision engineering through editorial rhythm, negative space, and material honesty.",
      concept_direction:
        "Built around the visual grammar of an acoustic chamber: raw cast concrete spaces, measured Swiss grid annotations, warm paper tones, and a solitary lime calibration marker inspired by studio metering instruments.",
      design_development:
        "We developed a modular typographic system pairing tight grotesk headlines with monospaced frequency specs, disciplined black-and-white architectural photography, and an interactive listening-room scroll study.",
      services: [
        "Brand & Identity",
        "Creative Direction",
        "Product Storytelling",
        "Digital Experiences",
      ],
      deliverables: [
        "Visual identity & typographic system",
        "Industrial art direction guidelines",
        "Packaging & hardware stencil language",
        "Flagship web experience prototype",
        "Product launch film treatment",
      ],
      seo_title: "Monolith Audio — Conceptual Case Study | FRAME / FORM",
      seo_description:
        "A conceptual brand identity, art direction, and product storytelling study for Monolith Audio by FRAME / FORM.",
      media: [
        {
          id: "media-mono-1",
          project_id: "proj-monolith-audio",
          media_type: "image",
          url: "/images/monolith-hero.jpg",
          alt_text: "Symmetrical concrete architectural interior with overhead light bar",
          caption: "PLATE 01 — Spatial acoustics and architectural silence study.",
          aspect_ratio: "16/9",
          sort_order: 1,
          created_at: NOW,
        },
        {
          id: "media-mono-2",
          project_id: "proj-monolith-audio",
          media_type: "image",
          url: "/images/monolith-detail.png",
          alt_text: "Macro study of precision-machined anodized rotary dial and acoustic grille",
          caption: "PLATE 02 — Tactile knurled hardware dial and calibration accent.",
          aspect_ratio: "4/5",
          sort_order: 2,
          created_at: NOW,
        },
      ],
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: "proj-solstice-run",
      slug: "solstice-run",
      title: "SOLSTICE RUN",
      category: "Film & Motion / Campaigns",
      year: 2026,
      short_description:
        "A monochrome night-run campaign and motion narrative built around weather, cadence, and unhurried cinematic tension.",
      is_conceptual: true,
      featured: true,
      published: true,
      sort_order: 2,
      layout_variant: "asymmetric-left",
      cover_image: "/images/solstice-hero.jpg",
      cover_alt:
        "Monochrome 35mm night street photograph with lone figure moving through heavy backlit rain under stone facades",
      accent_label: "CONCEPT 02",
      intro:
        "Solstice Run is a conceptual commercial campaign imagining a technical running capsule stripped of stadium hype. Instead of loud split-times and adrenaline cuts, the film direction leans into heavy weather, breath cadence, and candid night cinematography.",
      challenge:
        "Performance apparel campaigns routinely shout with aggressive neon graphics and hyper-fast editing. The creative prompt asked how restraint, grain, and cinema-grade pacing can make endurance feel magnetic.",
      concept_direction:
        "Inspired by black-and-white European street cinema and documentary sports photography. Rain-lit asphalt, natural tungsten streetlamps, and stark rooftop concrete planes replace glossy studio backdrops.",
      design_development:
        "We structured the campaign as three interconnected chapters — Weather, Stride, and Rooftop — paired with vertical social cut-downs, kinetic subtitle timing, and an editorial microsite blueprint.",
      services: [
        "Film & Motion",
        "Campaigns & Content",
        "Creative Direction",
        "Creative Strategy",
      ],
      deliverables: [
        "90-second launch film director's treatment",
        "Shot list & monochrome grade script",
        "Social campaign vertical system",
        "OOH & poster editorial layouts",
        "Campaign typography toolkit",
      ],
      seo_title: "Solstice Run — Conceptual Case Study | FRAME / FORM",
      seo_description:
        "A conceptual campaign direction and film treatment for Solstice Run by FRAME / FORM.",
      media: [
        {
          id: "media-sol-1",
          project_id: "proj-solstice-run",
          media_type: "image",
          url: "/images/solstice-hero.jpg",
          alt_text: "Grainy black-and-white night frame with figure moving through heavy rain",
          caption: "PLATE 01 — Chapter I: Streetlight grain and weather exposure study.",
          aspect_ratio: "16/9",
          sort_order: 1,
          created_at: NOW,
        },
        {
          id: "media-sol-2",
          project_id: "proj-solstice-run",
          media_type: "image",
          url: "/images/solstice-editorial.jpg",
          alt_text: "Runner dressed in matte black sprinting across a striped concrete rooftop",
          caption: "PLATE 02 — Chapter II: Stark daylight geometry and motion framing.",
          aspect_ratio: "16/9",
          sort_order: 2,
          created_at: NOW,
        },
      ],
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: "proj-kinetik-labs",
      slug: "kinetik-labs",
      title: "KINETIK LABS",
      category: "Digital Experiences / Spatial Direction",
      year: 2025,
      short_description:
        "Exhibition art direction and an interactive web system translating architectural contrast and elemental motion to screen.",
      is_conceptual: true,
      featured: true,
      published: true,
      sort_order: 3,
      layout_variant: "asymmetric-right",
      cover_image: "/images/kinetik-hero.jpg",
      cover_alt:
        "High-contrast monochrome architectural photograph of sculpted dark stone staircase cutting sharply against white sky",
      accent_label: "CONCEPT 03",
      intro:
        "Kinetik Labs is a self-initiated digital and spatial concept studying how web interfaces can borrow directly from architectural exhibitions: hard edge contrast, disciplined rhythm, and deliberate pauses.",
      challenge:
        "Interactive design showcases often drown in heavy WebGL effects that compromise speed and legibility. The goal was to build spatial tension through light, shadow, scale, and responsive choreography.",
      concept_direction:
        "Juxtaposing razor-sharp stone geometry with raw elemental motion — alternating dense obsidian mass against unprinted warm paper space.",
      design_development:
        "Translated architectural sightlines into an asymmetric grid system with varied directional mask reveals, scroll-linked motion pacing, and crisp contrast across every screen size.",
      services: [
        "Digital Experiences",
        "Creative Direction",
        "Creative Strategy",
      ],
      deliverables: [
        "Exhibition art direction deck",
        "Interactive web design system",
        "Motion choreography specifications",
        "Responsive layout & grid architecture",
        "Environmental signage concepts",
      ],
      seo_title: "Kinetik Labs — Conceptual Case Study | FRAME / FORM",
      seo_description:
        "A conceptual digital experience and spatial design study for Kinetik Labs by FRAME / FORM.",
      media: [
        {
          id: "media-kin-1",
          project_id: "proj-kinetik-labs",
          media_type: "image",
          url: "/images/kinetik-hero.jpg",
          alt_text: "Monochrome sculpted concrete staircase edge against white sky",
          caption: "PLATE 01 — Edge tension study and stark tonal division.",
          aspect_ratio: "4/3",
          sort_order: 1,
          created_at: NOW,
        },
        {
          id: "media-kin-2",
          project_id: "proj-kinetik-labs",
          media_type: "image",
          url: "/images/kinetik-force.jpg",
          alt_text: "Monochrome waterfall plunging sharply between dark basalt rock walls",
          caption: "PLATE 02 — Motion pacing reference: velocity framed by stillness.",
          aspect_ratio: "4/5",
          sort_order: 2,
          created_at: NOW,
        },
      ],
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: "proj-verve-architecture",
      slug: "verve-architecture",
      title: "VERVE ARCHITECTURE",
      category: "Brand & Identity / Digital Platform",
      year: 2025,
      short_description:
        "A restrained editorial identity and digital monograph rooted in cast concrete proportion, brass inlay, and quiet permanence.",
      is_conceptual: true,
      featured: true,
      published: true,
      sort_order: 4,
      layout_variant: "vertical-editorial",
      cover_image: "/images/verve-hero.jpg",
      cover_alt:
        "Low-angle architectural photograph of monumental raw concrete facade featuring three circular oculi and bronze inlay panel",
      accent_label: "CONCEPT 04",
      intro:
        "Verve Architecture is a conceptual identity created for a contemporary architectural practice dedicated to raw concrete, daylight choreography, and enduring civic structures.",
      challenge:
        "Architectural portfolios frequently reduce three-dimensional light and mass to tiny uniform thumbnails. Our study sought a digital reading experience that respects proportion, scale, and quiet viewing time.",
      concept_direction:
        "Proportion rules replace decorative ornament. Every page mirrors structural elevations: generous vertical margins, crisp index coordinates, tactile stone close-ups, and calm paper-white typography.",
      design_development:
        "Engineered a flexible monograph template capable of alternating monumental facades with material detail spreads, elevation annotations, and clean specification tables.",
      services: [
        "Brand & Identity",
        "Digital Experiences",
        "Creative Strategy",
      ],
      deliverables: [
        "Wordmark & proportional grid system",
        "Digital monograph architecture",
        "Material specification index design",
        "Print dossier & elevation template",
      ],
      seo_title: "Verve Architecture — Conceptual Case Study | FRAME / FORM",
      seo_description:
        "A conceptual brand identity and architectural monograph study for Verve Architecture by FRAME / FORM.",
      media: [
        {
          id: "media-verve-1",
          project_id: "proj-verve-architecture",
          media_type: "image",
          url: "/images/verve-hero.jpg",
          alt_text: "Monumental concrete facade with three circular openings and copper inlay",
          caption: "PLATE 01 — Low-angle structural elevation study.",
          aspect_ratio: "4/3",
          sort_order: 1,
          created_at: NOW,
        },
        {
          id: "media-verve-2",
          project_id: "proj-verve-architecture",
          media_type: "image",
          url: "/images/verve-texture.jpg",
          alt_text: "Extreme close-up of raw board-formed architectural concrete seam",
          caption: "PLATE 02 — Cast timber grain and surface patina detail.",
          aspect_ratio: "16/9",
          sort_order: 2,
          created_at: NOW,
        },
      ],
      created_at: NOW,
      updated_at: NOW,
    },
    {
      id: "proj-nocturne-press",
      slug: "nocturne-press",
      title: "NOCTURNE PRESS",
      category: "Creative Direction / Editorial System",
      year: 2024,
      short_description:
        "Identity direction, monograph pacing, and print-to-digital release concept for an independent publisher of visual culture.",
      is_conceptual: true,
      featured: true,
      published: true,
      sort_order: 5,
      layout_variant: "gallery-spread",
      cover_image: "/images/nocturne-hero.jpg",
      cover_alt:
        "Moody shallow-depth photograph of reading glasses resting across an open editorial print magazine spread",
      accent_label: "CONCEPT 05",
      intro:
        "Nocturne Press is a conceptual publishing house celebrating slow-read visual monographs, contemporary essays, and tactile archival printing in an accelerated feed culture.",
      challenge:
        "Translating the weight of uncoated cotton paper, open spreads, and sewn spines into a digital storefront and editorial identity without mimicking dated skeuomorphism.",
      concept_direction:
        "Shallow optical depth, generous paper margins, understated serif-free hierarchy, and calm editorial index markers establish unmistakable shelf presence across print and screen.",
      design_development:
        "Paired a modular edition-catalog system with architectural gallery spreads, release calendars, and tactile micro-interactions calibrated for unhurried reading.",
      services: [
        "Brand & Identity",
        "Creative Direction",
        "Campaigns & Content",
      ],
      deliverables: [
        "Publishing house identity system",
        "Hardcover & spine grid templates",
        "Digital reading room & release concept",
        "Launch campaign editorial frames",
      ],
      seo_title: "Nocturne Press — Conceptual Case Study | FRAME / FORM",
      seo_description:
        "A conceptual publishing identity and editorial direction study for Nocturne Press by FRAME / FORM.",
      media: [
        {
          id: "media-noc-1",
          project_id: "proj-nocturne-press",
          media_type: "image",
          url: "/images/nocturne-hero.jpg",
          alt_text: "Open editorial magazine spread photographed with shallow depth of field",
          caption: "PLATE 01 — Tactile editorial print study and page rhythm.",
          aspect_ratio: "16/9",
          sort_order: 1,
          created_at: NOW,
        },
        {
          id: "media-noc-2",
          project_id: "proj-nocturne-press",
          media_type: "image",
          url: "/images/studio-architecture.jpg",
          alt_text: "Soaring geometric museum atrium with skylight shadows",
          caption: "PLATE 02 — Spatial reference for exhibition monograph launch.",
          aspect_ratio: "4/5",
          sort_order: 2,
          created_at: NOW,
        },
      ],
      created_at: NOW,
      updated_at: NOW,
    },
  ],
  services: [
    {
      id: "srv-01",
      code: "01",
      slug: "brand-and-identity",
      title: "BRAND & IDENTITY",
      short_title: "Brand & Identity",
      summary:
        "Visual identity, brand systems, art direction, and unmistakable design language.",
      description:
        "We build living visual identities engineered to hold presence across screens, film, packaging, and space. Every mark, grid, and typographic proportion is constructed with editorial intent so your brand feels singular before a single word is read.",
      deliverables: [
        "Visual identity & wordmark systems",
        "Typography & color architecture",
        "Art direction & photography guidelines",
        "Packaging & print system design",
        "Comprehensive brand design manuals",
      ],
      ideal_for:
        "New ventures defining category authority and established brands sharpening their cultural edge.",
      media_image: "/images/verve-hero.jpg",
      media_alt: "Monumental architectural facade representing enduring brand systems",
      accent_note: "SYSTEMS BUILT TO ENDURE",
      sort_order: 1,
      published: true,
      updated_at: NOW,
    },
    {
      id: "srv-02",
      code: "02",
      slug: "digital-experiences",
      title: "DIGITAL EXPERIENCES",
      short_title: "Digital Experiences",
      summary:
        "Websites, web applications, interactive experiences, and refined frontend engineering.",
      description:
        "From flagship brand sites to bespoke interactive narratives, we unite visual direction with production engineering. Motion, responsiveness, accessibility, and speed are composed together from day one — never bolted on at launch.",
      deliverables: [
        "Editorial & flagship studio websites",
        "Interactive storytelling & microsites",
        "Custom motion choreography systems",
        "Next.js & TypeScript frontend architecture",
        "CMS & scalable content infrastructure",
      ],
      ideal_for:
        "Teams demanding digital presence that performs cleanly while feeling unmistakably art-directed.",
      media_image: "/images/studio-architecture.jpg",
      media_alt: "Geometric gallery skylight representing spatial digital architecture",
      accent_note: "FAST, TACTILE, CONSIDERED",
      sort_order: 2,
      published: true,
      updated_at: NOW,
    },
    {
      id: "srv-03",
      code: "03",
      slug: "film-and-motion",
      title: "FILM & MOTION",
      short_title: "Film & Motion",
      summary:
        "Commercial films, promotional videos, product films, and kinetic motion graphics.",
      description:
        "We treat every frame like a photograph and every edit like a piece of music. Whether directing a brand manifesto film, a sculptural product reveal, or kinetic typographic sequences, our pacing prioritizes emotion and clarity.",
      deliverables: [
        "Commercial & brand launch films",
        "Product storytelling & hero loops",
        "Kinetic typography & title sequences",
        "Director's treatments & visual scripts",
        "Post-production pacing & color direction",
      ],
      ideal_for:
        "Product launches, cultural drops, and digital platforms requiring unmistakable visual momentum.",
      media_image: "/images/hero-cinema.jpg",
      media_alt: "Cinema camera rig in moody tungsten studio light",
      accent_note: "PACING, LIGHT, EMOTION",
      sort_order: 3,
      published: true,
      updated_at: NOW,
    },
    {
      id: "srv-04",
      code: "04",
      slug: "campaigns-and-content",
      title: "CAMPAIGNS & CONTENT",
      short_title: "Campaigns & Content",
      summary:
        "Social media campaigns, short-form reels, content production, and digital advertising creative.",
      description:
        "Modern campaigns live across rapidly shifting vertical, widescreen, and print canvases. We design cohesive creative toolkits and editorial content systems that cut through crowded feeds without diluting brand integrity.",
      deliverables: [
        "Multi-channel campaign creative direction",
        "Vertical reels & social video formats",
        "Editorial photo & still-life direction",
        "Digital advertising creative suites",
        "Launch rollout calendars & asset kits",
      ],
      ideal_for:
        "Brands releasing products, seasonal drops, or cultural stories built to travel organically.",
      media_image: "/images/solstice-editorial.jpg",
      media_alt: "Runner moving sharply across striped concrete rooftop",
      accent_note: "BUILT TO MOVE CULTURE",
      sort_order: 4,
      published: true,
      updated_at: NOW,
    },
    {
      id: "srv-05",
      code: "05",
      slug: "creative-strategy",
      title: "CREATIVE STRATEGY",
      short_title: "Creative Strategy",
      summary:
        "Creative planning, product storytelling, positioning, and end-to-end campaign direction.",
      description:
        "Original work starts with a sharp point of view. Before we open a design tool or frame a shot, we distill what makes your idea matter, define the narrative arc, and align every creative decision around clear commercial ambition.",
      deliverables: [
        "Brand positioning & verbal direction",
        "Product narrative & storytelling frameworks",
        "Audience & cultural territory mapping",
        "Campaign architecture & creative briefs",
        "Ongoing creative advisory & direction",
      ],
      ideal_for:
        "Founders and marketing leads seeking clarity, conviction, and sharper creative leverage.",
      media_image: "/images/nocturne-hero.jpg",
      media_alt: "Open editorial magazine study representing strategic craft",
      accent_note: "CONVICTION BEFORE EXECUTION",
      sort_order: 5,
      published: true,
      updated_at: NOW,
    },
  ],
  enquiries: [],
};
