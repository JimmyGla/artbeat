import { describe, it, expect } from 'vitest'
import { artFormName, cityName, countryName } from '../dataNames'

describe('dataNames', () => {
  it('gives Italian names for every art form the API serves today', () => {
    const live = ['architecture', 'design', 'drawing', 'installation', 'painting',
      'performance', 'photography', 'sculpture', 'textile', 'video']
    for (const slug of live) {
      const name = artFormName({ slug, name: 'EN' }, 'it')
      expect(name, slug).not.toBe('EN')
    }
    expect(artFormName({ slug: 'painting', name: 'Painting' }, 'it')).toBe('Pittura')
  })

  it('keeps the API name in English, and for anything not listed', () => {
    expect(artFormName({ slug: 'painting', name: 'Painting' }, 'en')).toBe('Painting')
    expect(artFormName({ slug: 'ceramics', name: 'Ceramics' }, 'it')).toBe('Ceramics')
    expect(artFormName({ name: 'Painting' }, 'it')).toBe('Painting')
    expect(artFormName({ slug: 'toString', name: 'X' }, 'it')).toBe('X')
  })

  it('translates cities and countries', () => {
    expect(cityName({ slug: 'milan', name: 'Milan' }, 'it')).toBe('Milano')
    expect(cityName({ slug: 'milan', name: 'Milan' }, 'en')).toBe('Milan')
    expect(cityName({ slug: 'turin', name: 'Turin' }, 'it')).toBe('Turin')
    expect(countryName('Italy', 'it')).toBe('Italia')
    expect(countryName('Italy', 'en')).toBe('Italy')
  })
})
