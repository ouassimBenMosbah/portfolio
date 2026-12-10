import { Lang, LANGS } from '../content/content.types';

/** The same page in another language: "/fr/cv?x=1#a" -> "/en/cv?x=1#a". */
export function switchLangInUrl(url: string, target: Lang): string {
  const [path, rest = ''] = splitOnce(url, /[?#]/);
  const segments = path.split('/').filter(Boolean);
  if (segments.length > 0 && (LANGS as readonly string[]).includes(segments[0])) {
    segments[0] = target;
  } else {
    segments.unshift(target);
  }
  return '/' + segments.join('/') + rest;
}

function splitOnce(value: string, separator: RegExp): [string, string?] {
  const index = value.search(separator);
  return index === -1 ? [value] : [value.slice(0, index), value.slice(index)];
}
