import { compressToEncodedURIComponent } from 'lz-string'
import { describe, expect, it } from 'vitest'
import { addTask, emptyTaskList, toggleTask } from '../../src/state/taskList'
import { decodeUrlState, encodeUrlState } from '../../src/state/urlCodec'

describe('urlCodec', () => {
  it('round-trips a TaskList through encode/decode', () => {
    let list = addTask(emptyTaskList('Groceries'), 'Milk')
    list = addTask(list, 'Eggs')
    list = toggleTask(list, list.tasks[0].id)

    const decoded = decodeUrlState(encodeUrlState(list))

    expect(decoded).toEqual(list)
  })

  it('returns null when the hash fragment has no state param', () => {
    expect(decodeUrlState('')).toBeNull()
    expect(decodeUrlState('foo=bar')).toBeNull()
  })

  it('returns null for a corrupted encoded value instead of throwing', () => {
    expect(decodeUrlState('s=not-valid-compressed-data')).toBeNull()
  })

  it('returns null for an unsupported version envelope', () => {
    // Build a well-formed envelope carrying a version this codec doesn't
    // recognize, to confirm old code rejects links from a future format
    // rather than misinterpreting them.
    const futureEnvelope = { v: 999, list: { title: '', tasks: [] } }
    const encoded = compressToEncodedURIComponent(JSON.stringify(futureEnvelope))
    expect(decodeUrlState(`s=${encoded}`)).toBeNull()
  })
})
