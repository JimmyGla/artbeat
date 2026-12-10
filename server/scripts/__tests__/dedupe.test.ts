import { describe, it, expect } from 'vitest'
import { overlaps, similarity, titleKey, TITLE_SIMILARITY, sameShow, wordsContained, clusterShows } from '../dedupe'

const day = (iso: string) => new Date(`${iso}T00:00:00Z`)
const run = (startsOn: string | null, endsOn: string | null) => ({
  run: 'TEMPORARY', startsOn: startsOn ? day(startsOn) : null, endsOn: endsOn ? day(endsOn) : null,
})

describe('overlaps', () => {
  it('matches a closing-date-only run with the same show from arte.it', () => {
    // Triennale gives only "Fino al 14 febbraio 2027"; arte.it has both dates.
    expect(overlaps(run(null, '2027-02-14'), run('2026-11-11', '2027-02-14'))).toBe(true)
  })

  it('keeps apart a closing-date-only run and a later run of the same title', () => {
    expect(overlaps(run(null, '2026-06-30'), run('2026-11-11', '2027-02-14'))).toBe(false)
  })

  it('never matches a run with no dates at all', () => {
    expect(overlaps(run(null, null), run('2026-11-11', '2027-02-14'))).toBe(false)
  })
})

describe('titleKey', () => {
  it("treats the venue's and arte.it's titles as the same show", () => {
    // arte.it as stored (its listing suffix is split off at scrape time) and
    // Triennale's two-line heading, joined; with and without the full stop.
    const arteIt = titleKey('Correspondences. Soundwalk Collective & Patti Smith')
    expect(similarity(titleKey('Correspondences. Soundwalk Collective & Patti Smith'), arteIt)).toBe(1)
    expect(similarity(titleKey('Correspondences Soundwalk Collective & Patti Smith'), arteIt))
      .toBeGreaterThanOrEqual(TITLE_SIMILARITY)
  })
})

// The venue's own row and arte.it's row, as each source words them (2026-12-04).
const show = (title: string, startsOn: string | null, endsOn: string | null) => ({ title, ...run(startsOn, endsOn) })

describe('sameShow', () => {
  it("merges Brera's and arte.it's wording of the same show", () => {
    // Number vs word, reordered subtitle, opening a day apart.
    expect(sameShow(
      show('100 ANNI PER BRERA. Doni e acquisti degli Amici', '2026-10-06', '2027-02-14'),
      show('Cento anni per Brera. Acquisti e doni degli Amici', '2026-10-07', '2027-02-14'),
    )).toBe(true)
  })

  it("merges the Braidense's short title with arte.it's title plus subtitle", () => {
    expect(sameShow(
      show('L’isola del giorno prima', '2026-10-02', '2027-01-10'),
      show('L’isola del giorno prima. Libri, mari e macchine del sapere', '2026-10-02', '2027-01-10'),
    )).toBe(true)
  })

  it("merges Citterio's capitalised heading with arte.it's", () => {
    expect(sameShow(
      show('I MAESTRI DI BRERA. Insegnare l’arte', '2026-10-30', '2027-01-10'),
      show('I Maestri di Brera. Insegnare l’arte', '2026-10-30', '2027-01-10'),
    )).toBe(true)
  })

  it('keeps apart two shows at one venue that close on the same day', () => {
    // Palazzo Citterio, both closing 10 January 2027.
    expect(sameShow(
      show('Carlo Maria Mariani. L’eternità della pittura', '2026-10-09', '2027-01-10'),
      show('I Maestri di Brera. Insegnare l’arte', '2026-10-30', '2027-01-10'),
    )).toBe(false)
  })

  it('needs the runs to coincide before trusting shared words', () => {
    // Same words, but a different closing day: a later edition, not a copy.
    expect(sameShow(
      show('L’isola del giorno prima', '2026-10-02', '2027-01-10'),
      show('L’isola del giorno prima. Libri, mari e macchine del sapere', '2026-10-02', '2027-02-10'),
    )).toBe(false)
  })

  it('does not trust shared words in very short titles', () => {
    expect(wordsContained('Picasso', 'Picasso. Opere su carta')).toBe(false)
  })

  it('keeps apart sister shows that differ by one content word, even with the same run', () => {
    const pairs: [string, string][] = [
      ['Il ritratto di Lucio Fontana', 'Il paesaggio di Lucio Fontana'],
      ['Brera incontra il Museo Egizio', 'Brera incontra il Museo Poldi'],
      ['Opere su carta di Picasso', 'Opere su tela di Picasso'],
    ]
    for (const [a, b] of pairs) {
      expect(sameShow(show(a, '2026-10-06', '2027-02-14'), show(b, '2026-10-08', '2027-02-14'))).toBe(false)
    }
    // The word rule keeps these apart too; the older edit-distance rule still
    // scores them 0.90 and merges them (a known limit, not changed here).
    expect(wordsContained('Premio Arte Milano 2026 sezione pittura', 'Premio Arte Milano 2026 sezione scultura')).toBe(false)
  })
})

describe('clusterShows', () => {
  it("groups each of a venue's shows with its arte.it copy, and nothing else", () => {
    const rows = [
      show('Carlo Maria Mariani. L’eternità della pittura', '2026-10-09', '2027-01-10'),
      show('I MAESTRI DI BRERA. Insegnare l’arte', '2026-10-30', '2027-01-10'),
      show('MAE – Marina Abramović Element', '2026-11-19', '2027-02-17'),
      show('Carlo Maria Mariani. L’eternità della pittura', '2026-10-09', '2027-01-10'),
      show('I Maestri di Brera. Insegnare l’arte', '2026-10-30', '2027-01-10'),
      show('MAE – Marina Abramović Element', '2026-11-19', '2027-02-17'),
      show('Mario Schifano. The Ultimate', '2027-01-29', '2027-05-02'),
    ]
    const sizes = clusterShows(rows).map((c) => c.length).sort()
    expect(sizes).toEqual([1, 2, 2, 2])
  })
})
