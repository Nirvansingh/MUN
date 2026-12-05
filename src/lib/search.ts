import { MunFile, SearchResult } from './types';

export function performSearch(files: MunFile[], query: string): SearchResult[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  const results: SearchResult[] = [];
  const filteredWords = q.split(/\s+/).filter(w => w.length > 1);
  const queryWords = filteredWords.length > 0 ? filteredWords : [q];

  files.forEach(file => {
    if (file.content.length > 500000) return;
    const nameLower = file.name.toLowerCase();

    let relevance = 0;
    const matches: { lineNum: number; text: string }[] = [];

    if (nameLower.includes(q)) relevance += 10;

    const lines = file.content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineLower = line.toLowerCase();
      if (queryWords.some(w => lineLower.includes(w))) {
        matches.push({ lineNum: i, text: line.trim() });
        relevance += 1;
        if (lineLower.includes(q)) relevance += 2;
      }
      if (matches.length >= 5) break;
    }

    if (relevance > 0) {
      results.push({ file, relevance, matches });
    }
  });

  results.sort((a, b) => b.relevance - a.relevance);
  return results;
}

export function highlightMatch(text: string, words: string[]): string {
  const result = escapeHtml(text);
  const validWords = words.filter(Boolean);
  if (validWords.length === 0) return result;
  const pattern = validWords
    .map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  const re = new RegExp(`(${pattern})`, 'gi');
  return result.replace(re, '<mark class="match">$1</mark>');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
