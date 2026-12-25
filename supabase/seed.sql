-- ==============================================================================
-- FRAME / FORM — Conceptual Seed Data for Supabase
-- ==============================================================================
-- Run after supabase/schema.sql. All projects are explicitly marked
-- is_conceptual = true. No real clients, awards, or testimonials are claimed.
-- ==============================================================================

insert into public.site_settings (id, brand_name, tagline, hero_headline, hero_subcopy, manifesto_headline, studio_headline, contact_headline, contact_email, availability_label)
values (
  'primary',
  'FRAME / FORM',
  'Ideas Deserve Impact.',
  'WE MAKE IDEAS IMPOSSIBLE TO IGNORE.',
  'Strategy, design, film and digital experiences for brands ready to move culture forward.',
  'GOOD DESIGN GETS ATTENTION. GREAT IDEAS MAKE IT MATTER.',
  'WE BELIEVE THE DETAILS ARE THE DIFFERENCE.',
  'HAVE SOMETHING WORTH MAKING?',
  'hello@frameandform.example',
  'OPEN FOR SELECT COMMISSIONS — 2026'
)
on conflict (id) do nothing;

insert into public.services (code, slug, title, short_title, summary, description, deliverables, ideal_for, media_image, media_alt, accent_note, sort_order, published)
values
  ('01', 'brand-and-identity', 'BRAND & IDENTITY', 'Brand & Identity',
   'Visual identity, brand systems, art direction, and unmistakable design language.',
   'We build living visual identities engineered to hold presence across screens, film, packaging, and space.',
   array['Visual identity & wordmark systems','Typography & color architecture','Art direction & photography guidelines','Packaging & print system design','Comprehensive brand design manuals'],
   'New ventures defining category authority and established brands sharpening their cultural edge.',
   '/images/verve-hero.jpg', 'Monumental architectural facade representing enduring brand systems', 'SYSTEMS BUILT TO ENDURE', 1, true),
  ('02', 'digital-experiences', 'DIGITAL EXPERIENCES', 'Digital Experiences',
   'Websites, web applications, interactive experiences, and refined frontend engineering.',
   'From flagship brand sites to bespoke interactive narratives, we unite visual direction with production engineering.',
   array['Editorial & flagship studio websites','Interactive storytelling & microsites','Custom motion choreography systems','Next.js & TypeScript frontend architecture','CMS & scalable content infrastructure'],
   'Teams demanding digital presence that performs cleanly while feeling unmistakably art-directed.',
   '/images/studio-architecture.jpg', 'Geometric gallery skylight representing spatial digital architecture', 'FAST, TACTILE, CONSIDERED', 2, true),
  ('03', 'film-and-motion', 'FILM & MOTION', 'Film & Motion',
   'Commercial films, promotional videos, product films, and kinetic motion graphics.',
   'We treat every frame like a photograph and every edit like a piece of music.',
   array['Commercial & brand launch films','Product storytelling & hero loops','Kinetic typography & title sequences','Director''s treatments & visual scripts','Post-production pacing & color direction'],
   'Product launches, cultural drops, and digital platforms requiring unmistakable visual momentum.',
   '/images/hero-cinema.jpg', 'Cinema camera rig in moody tungsten studio light', 'PACING, LIGHT, EMOTION', 3, true),
  ('04', 'campaigns-and-content', 'CAMPAIGNS & CONTENT', 'Campaigns & Content',
   'Social media campaigns, short-form reels, content production, and digital advertising creative.',
   'We design cohesive creative toolkits and editorial content systems that cut through crowded feeds without diluting brand integrity.',
   array['Multi-channel campaign creative direction','Vertical reels & social video formats','Editorial photo & still-life direction','Digital advertising creative suites','Launch rollout calendars & asset kits'],
   'Brands releasing products, seasonal drops, or cultural stories built to travel organically.',
   '/images/solstice-editorial.jpg', 'Runner moving sharply across striped concrete rooftop', 'BUILT TO MOVE CULTURE', 4, true),
  ('05', 'creative-strategy', 'CREATIVE STRATEGY', 'Creative Strategy',
   'Creative planning, product storytelling, positioning, and end-to-end campaign direction.',
   'Original work starts with a sharp point of view. Before we open a design tool or frame a shot, we distill what makes your idea matter.',
   array['Brand positioning & verbal direction','Product narrative & storytelling frameworks','Audience & cultural territory mapping','Campaign architecture & creative briefs','Ongoing creative advisory & direction'],
   'Founders and marketing leads seeking clarity, conviction, and sharper creative leverage.',
   '/images/nocturne-hero.jpg', 'Open editorial magazine study representing strategic craft', 'CONVICTION BEFORE EXECUTION', 5, true)
on conflict (slug) do nothing;

insert into public.projects (
  slug, title, category, year, short_description, is_conceptual, featured, published, sort_order, layout_variant,
  cover_image, cover_alt, accent_label, intro, challenge, concept_direction, design_development, services, deliverables
)
values
  ('monolith-audio', 'MONOLITH AUDIO', 'Brand & Identity / Product Storytelling', 2026,
   'Acoustic architecture translated into a restrained visual identity, industrial film language, and flagship listening experience.',
   true, true, true, 1, 'full-cinematic',
   '/images/monolith-hero.jpg', 'Symmetrical brutalist concrete corridor illuminated by overhead light bar', 'CONCEPT 01',
   'Monolith Audio is an internal conceptual study exploring how reference-grade industrial sound hardware can shed nostalgic hi-fi cliches in favor of calm architectural restraint.',
   'High-end audio products often rely on dense technical spec sheets and dark metallic renders that blur together.',
   'Built around the visual grammar of an acoustic chamber: raw cast concrete spaces, measured Swiss grid annotations, warm paper tones, and a solitary lime calibration marker.',
   'We developed a modular typographic system pairing tight grotesk headlines with monospaced frequency specs and disciplined architectural photography.',
   array['Brand & Identity','Creative Direction','Product Storytelling','Digital Experiences'],
   array['Visual identity & typographic system','Industrial art direction guidelines','Packaging & hardware stencil language','Flagship web experience prototype','Product launch film treatment']),
  ('solstice-run', 'SOLSTICE RUN', 'Film & Motion / Campaigns', 2026,
   'A monochrome night-run campaign and motion narrative built around weather, cadence, and unhurried cinematic tension.',
   true, true, true, 2, 'asymmetric-left',
   '/images/solstice-hero.jpg', 'Monochrome 35mm night street photograph with lone figure moving through backlit rain', 'CONCEPT 02',
   'Solstice Run is a conceptual commercial campaign imagining a technical running capsule stripped of stadium hype.',
   'Performance apparel campaigns routinely shout with aggressive neon graphics and hyper-fast editing.',
   'Inspired by black-and-white European street cinema and documentary sports photography.',
   'Structured as three interconnected chapters paired with vertical social cut-downs and kinetic subtitle timing.',
   array['Film & Motion','Campaigns & Content','Creative Direction','Creative Strategy'],
   array['90-second launch film director''s treatment','Shot list & monochrome grade script','Social campaign vertical system','OOH & poster editorial layouts','Campaign typography toolkit']),
  ('kinetik-labs', 'KINETIK LABS', 'Digital Experiences / Spatial Direction', 2025,
   'Exhibition art direction and an interactive web system translating architectural contrast and elemental motion to screen.',
   true, true, true, 3, 'asymmetric-right',
   '/images/kinetik-hero.jpg', 'High-contrast monochrome architectural photograph of sculpted dark stone staircase', 'CONCEPT 03',
   'Kinetik Labs is a self-initiated digital and spatial concept studying how web interfaces can borrow directly from architectural exhibitions.',
   'Interactive design showcases often drown in heavy WebGL effects that compromise speed and legibility.',
   'Juxtaposing razor-sharp stone geometry with raw elemental motion.',
   'Translated architectural sightlines into an asymmetric grid system with varied directional mask reveals and scroll-linked pacing.',
   array['Digital Experiences','Creative Direction','Creative Strategy'],
   array['Exhibition art direction deck','Interactive web design system','Motion choreography specifications','Responsive layout & grid architecture','Environmental signage concepts']),
  ('verve-architecture', 'VERVE ARCHITECTURE', 'Brand & Identity / Digital Platform', 2025,
   'A restrained editorial identity and digital monograph rooted in cast concrete proportion, brass inlay, and quiet permanence.',
   true, true, true, 4, 'vertical-editorial',
   '/images/verve-hero.jpg', 'Low-angle architectural photograph of monumental raw concrete facade', 'CONCEPT 04',
   'Verve Architecture is a conceptual identity created for a contemporary architectural practice dedicated to raw concrete and daylight choreography.',
   'Architectural portfolios frequently reduce three-dimensional light and mass to tiny uniform thumbnails.',
   'Proportion rules replace decorative ornament. Every page mirrors structural elevations.',
   'Engineered a flexible monograph template alternating monumental facades with material detail spreads.',
   array['Brand & Identity','Digital Experiences','Creative Strategy'],
   array['Wordmark & proportional grid system','Digital monograph architecture','Material specification index design','Print dossier & elevation template']),
  ('nocturne-press', 'NOCTURNE PRESS', 'Creative Direction / Editorial System', 2024,
   'Identity direction, monograph pacing, and print-to-digital release concept for an independent publisher of visual culture.',
   true, true, true, 5, 'gallery-spread',
   '/images/nocturne-hero.jpg', 'Moody shallow-depth photograph of reading glasses resting on open magazine spread', 'CONCEPT 05',
   'Nocturne Press is a conceptual publishing house celebrating slow-read visual monographs and tactile archival printing.',
   'Translating the weight of uncoated cotton paper and sewn spines into a digital storefront without skeuomorphism.',
   'Shallow optical depth, generous paper margins, and calm editorial index markers establish unmistakable shelf presence.',
   'Paired a modular edition-catalog system with architectural gallery spreads and release calendars.',
   array['Brand & Identity','Creative Direction','Campaigns & Content'],
   array['Publishing house identity system','Hardcover & spine grid templates','Digital reading room & release concept','Launch campaign editorial frames'])
on conflict (slug) do nothing;
