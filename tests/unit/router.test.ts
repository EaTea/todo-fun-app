import { describe, expect, it } from 'vitest'
import { parseHash } from '../../src/router.svelte'

describe('parseHash', () => {
  it('treats an empty or root hash as home', () => {
    expect(parseHash('')).toEqual({ name: 'home' })
    expect(parseHash('#/')).toEqual({ name: 'home' })
  })

  it('parses a list route with its query fragment', () => {
    expect(parseHash('#/list?s=abc123')).toEqual({ name: 'list', hashFragment: 's=abc123' })
  })

  it('parses a list route with no query as an empty fragment', () => {
    expect(parseHash('#/list')).toEqual({ name: 'list', hashFragment: '' })
  })

  it('falls back to home for an unrecognized route', () => {
    expect(parseHash('#/unknown')).toEqual({ name: 'home' })
  })
})
