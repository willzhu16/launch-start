// Turns a rendered entry into HTML that still works inside a feed reader.
import { absoluteUrl } from './seo';

const TAG = /<[a-z](?:"[^"]*"|[^">])*>/gi;
const ORIGIN = absoluteUrl('/');

/**
 * Entry HTML for the RSS feed. Readers never run scripts, so those go, along with
 * the buttons they drive. Root-relative addresses gain the site's origin, because
 * a feed reader shows the entry away from the site.
 */
export function feedHtml(html: string): string {
  return html
    .replace(/<(script|button)\b[\s\S]*?<\/\1>/g, '')
    .replace(TAG, (tag) =>
      tag
        .replace(/(\s(?:href|src|poster)=")\/(?!\/)/g, `$1${ORIGIN}`)
        .replace(/\ssrcset="[^"]*"/g, (srcset) =>
          srcset.replace(/(["\s])\/(?!\/)/g, `$1${ORIGIN}`),
        ),
    );
}
