export type Segment =
  | { kind: 'text'; text: string }
  | { kind: 'project'; id: string }
  | { kind: 'resume' }
  | { kind: 'contact' };

const MARKER = /^\s*\[\[(projet:([a-z0-9-]+)|cv|contact)\]\]\s*$/;

/**
 * Split a (possibly still streaming) answer into text and card segments.
 * A marker must stand alone on its line. An unfinished marker at the very end
 * of a streaming answer is hidden until it completes.
 */
export function toSegments(
  answer: string,
  knownProjects: readonly string[],
  streaming = false,
): Segment[] {
  const lines = answer.split('\n');
  if (streaming && /^\s*\[\[[^\]]*\]?$/.test(lines[lines.length - 1] ?? '')) lines.pop();

  const segments: Segment[] = [];
  let buffer: string[] = [];
  const flush = () => {
    const text = cleanText(buffer.join('\n'));
    if (text) segments.push({ kind: 'text', text });
    buffer = [];
  };

  for (const line of lines) {
    const match = MARKER.exec(line);
    if (!match) {
      buffer.push(line);
      continue;
    }
    if (match[2] && !knownProjects.includes(match[2])) continue; // unknown id: drop it
    flush();
    if (match[2]) segments.push({ kind: 'project', id: match[2] });
    else if (match[1] === 'cv') segments.push({ kind: 'resume' });
    else segments.push({ kind: 'contact' });
  }
  flush();
  return segments;
}

/** Plain text only: drop markdown emphasis and headings the model might still use. */
function cleanText(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
