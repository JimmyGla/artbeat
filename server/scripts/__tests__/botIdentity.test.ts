import { describe, it, expect } from 'vitest'
import * as fs from 'fs'
import * as path from 'path'

// Every site we scrape sees this user agent. Its contact must be one we
// control: artbeat.app belongs to someone else, so a site owner who followed
// it would reach a stranger instead of us.
const SCRAPERS = ['scrapeEvents.ts', 'scrapeHours.ts']

describe('ArtBeatBot user agent', () => {
  for (const file of SCRAPERS) {
    const source = fs.readFileSync(path.join(__dirname, '..', file), 'utf8')

    it(`${file} names ArtBeatBot and links to our repository`, () => {
      expect(source).toMatch(/'ArtBeatBot\/1\.0 \(\+https:\/\/github\.com\/JimmyGla\/artbeat;[^']*\)'/)
    })

    it(`${file} never points sites at the artbeat.app domain, which we do not own`, () => {
      expect(source).not.toContain('artbeat.app')
    })
  }
})
