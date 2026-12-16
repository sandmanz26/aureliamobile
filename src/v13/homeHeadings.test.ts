import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('v13 Home and Overview section headings (U278)', () => {
  it('all come from SectionHeaderV13, so neighbours cannot drift apart', () => {
    for (const file of ['RecentChatsV13', 'NumbersV13', 'NoticedV13']) {
      const source = readFileSync(`src/v13/${file}.tsx`, 'utf8')
      expect(source, file).toContain('<SectionHeaderV13')
      expect(source, file).not.toContain('<h2')
    }
    expect(readFileSync('src/pages/HomePage.tsx', 'utf8')).toContain('<SectionHeaderV13 title={identityHints.suggestionsTitle}')
  })
})
