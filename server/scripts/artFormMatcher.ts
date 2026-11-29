/**
 * Infer the medium of a show from its title and description.
 *
 * Pure and separate from the tagging script so it can be tested: this decides
 * what a card and a map pin are coloured by, and a wrong guess is worse than
 * no guess — an untagged show falls back to its format label, which is at
 * least true.
 *
 * Deliberately conservative. Keywords must name the medium, not merely appear
 * near it: "fotografia" tags photography, but a photographer's name does not,
 * because we cannot tell a photographer from a painter by name alone.
 */

export interface ArtFormRule {
  slug:     string
  patterns: RegExp[]
}

/**
 * Word-boundary matching on a normalised string. Italian and English both,
 * since sources mix them freely.
 */
export const ART_FORM_RULES: ArtFormRule[] = [
  { slug: 'photography', patterns: [
    /\bfotografi[ache]\b/, /\bfotografo\b/, /\bphotograph(y|s|ic)\b/, /\bphoto\b/,
    /\bscatti\b/, /\bimmagini fotografiche\b/,
  ]},
  { slug: 'painting', patterns: [
    /\bpittur[ae]\b/, /\bdipint[oi]\b/, /\bpainting(s)?\b/, /\bpittore\b/,
    /\btel[ae]\b/, /\bacquerell[oi]\b/, /\baffresch[oi]\b/,
    // Movements that are unambiguously painting. Named movements are safe in a
    // way artist names are not: "Macchiaioli" is a school of painters, whereas
    // a surname tells you nothing about medium.
    /\bmacchiaiol[ie]\b/, /\bimpressionis[mt]/, /\bfuturis[mt]/,
    /\bmetafisic[ah]/, /\bespressionis[mt]/, /\bsurrealis[mt]/,
    /\brinascimento\b/, /\bbarocco\b/, /\bveduti[sm]/,
  ]},
  { slug: 'sculpture', patterns: [
    /\bscultur[ae]\b/, /\bsculpture(s)?\b/, /\bscultore\b/, /\bsculptor\b/,
    /\bbronz[oi]\b/, /\bmarm[oi]\b/,
  ]},
  { slug: 'design', patterns: [
    /\bdesign\b/, /\bdisegno industriale\b/, /\barredo\b/, /\bfurniture\b/,
    /\btipografi[ache]\b/, /\btypograph(y|ic)\b/, /\bgrafic[ao]\b/,
  ]},
  { slug: 'performance', patterns: [
    /\bperformance\b/, /\bperformativ[ao]\b/, /\bdanza\b/, /\bdance\b/,
    /\bteatro\s+(fisico|danza)\b/,
  ]},
  { slug: 'installation', patterns: [
    /\binstallazion[ei]\b/, /\binstallation(s)?\b/, /\bsite-specific\b/,
    /\bambiente immersivo\b/, /\bimmersiv[ao]\b/,
  ]},
  { slug: 'video', patterns: [
    /\bvideo\b/, /\bvideoart\b/, /\bvideoarte\b/, /\bfilmic[ao]\b/,
    /\bmoving image\b/, /\bcinema sperimentale\b/,
  ]},
  { slug: 'drawing', patterns: [
    /\bdisegn[oi]\b/, /\bdrawing(s)?\b/, /\bcarboncino\b/, /\bschizz[oi]\b/,
    /\bopere su carta\b/, /\bworks on paper\b/,
  ]},
  { slug: 'architecture', patterns: [
    /\barchitettur[ae]\b/, /\barchitecture\b/, /\barchitetto\b/, /\barchitect\b/,
    /\burbanistic[ao]\b/,
  ]},
  { slug: 'textile', patterns: [
    /\btessil[ei]\b/, /\btextile(s)?\b/, /\barazz[oi]\b/, /\btapestry\b/,
    /\bmoda\b/, /\bfashion\b/, /\bcouture\b/, /\bsartori[ale]\b/,
  ]},
]

/** Fold accents and typographic apostrophes, same reasoning as venue matching. */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[‘’ʼ`´]/g, "'")
    .toLowerCase()
}

/** At most this many art forms per show. Past two, a tag stops saying much. */
export const MAX_ART_FORMS = 2

/**
 * Text at or above this length is a press release, not a summary. In a summary
 * a medium mentioned once is the point; in a press release it is often an
 * aside ("an archive of period photographs", "a video interview").
 */
const LONG_TEXT = 500
/** Mentions a medium needs in long text when the title doesn't name it. */
const LONG_TEXT_MIN_MENTIONS = 3
/** A medium named in the title outweighs this many mentions in the text. */
const TITLE_WEIGHT = 3

function mentions(rule: ArtFormRule, text: string): number {
  let n = 0
  for (const re of rule.patterns) n += text.match(new RegExp(re.source, 'g'))?.length ?? 0
  return n
}

/**
 * The show's media, main one first, at most MAX_ART_FORMS.
 *
 * Scored, not keyword-spotted. Spotting worked while descriptions were one
 * line; on a full press text it tagged Matisse with five media, photography
 * first, because the release mentions period photographs once. So:
 *
 *  - a medium named in the title is kept and comes first, whatever the text;
 *  - otherwise long text must mention it repeatedly, and about as often as the
 *    leading medium (at least half its score);
 *  - the order is the score, and the first is what colours the pin.
 *
 * Multiple is still normal: a design show can be typography and furniture.
 */
export function matchArtForms(title: string | null | undefined, description?: string | null): string[] {
  const t = normalize(title ?? '')
  const d = normalize(description ?? '')
  if (!t && !d) return []

  const minMentions = d.length >= LONG_TEXT ? LONG_TEXT_MIN_MENTIONS : 1

  const scored = ART_FORM_RULES
    .map((rule, order) => {
      const inTitle = mentions(rule, t)
      const inText  = mentions(rule, d)
      return { slug: rule.slug, order, inTitle, inText, score: TITLE_WEIGHT * inTitle + inText }
    })
    .filter((s) => s.score > 0)
    // Named in the title beats any amount of text, then score; ties keep the
    // rule order, so the result never depends on sort stability.
    .sort((a, b) =>
      Number(b.inTitle > 0) - Number(a.inTitle > 0) || b.score - a.score || a.order - b.order)

  const top = scored[0]?.score ?? 0
  return scored
    .filter((s) => s.inTitle > 0 || (s.inText >= minMentions && s.score * 2 >= top))
    .slice(0, MAX_ART_FORMS)
    .map((s) => s.slug)
}
