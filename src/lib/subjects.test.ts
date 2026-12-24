import { describe, expect, it } from 'vitest'
import { GRADE_LEVELS, SUBJECTS, withSaved } from './subjects'

describe('withSaved', () => {
  it('keeps a saved value the app no longer lists', () => {
    expect(withSaved(SUBJECTS, 'Woodworking')).toEqual(['Woodworking', ...SUBJECTS])
  })

  it('leaves the list alone for a listed or empty value', () => {
    expect(withSaved(SUBJECTS, 'Math')).toEqual(SUBJECTS)
    expect(withSaved(GRADE_LEVELS, null)).toEqual(GRADE_LEVELS)
  })
})
