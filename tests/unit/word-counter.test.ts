import { describe, it, expect } from 'vitest'
import { countWords } from '../../lib/utils'

describe('Word Counter - countWords()', () => {
  it('should return 0 for empty or whitespace-only text', () => {
    expect(countWords('')).toBe(0)
    expect(countWords('   ')).toBe(0)
    expect(countWords(null as any)).toBe(0)
    expect(countWords(undefined as any)).toBe(0)
  })

  it('should count a single word correctly', () => {
    expect(countWords('hello')).toBe(1)
    expect(countWords('  world  ')).toBe(1)
  })

  it('should count a standard sentence/article correctly', () => {
    expect(countWords('This is a simple sentence for testing.')).toBe(7)
  })

  it('should handle special characters and punctuation correctly', () => {
    expect(countWords('hello, world! this-is-a-test.')).toBe(3) // "this-is-a-test." counts as 1 word
  })

  it('should count emojis as separate words if spaced', () => {
    expect(countWords('hello 👋 world 🚀')).toBe(4)
    expect(countWords('👋🚀')).toBe(1) // conjoined emoji counts as 1 word
  })

  it('should handle multiple consecutive spaces correctly', () => {
    expect(countWords('word1      word2      word3')).toBe(3)
  })

  it('should handle newlines and tabs correctly', () => {
    expect(countWords('line1\nline2\tline3')).toBe(3)
  })
})
