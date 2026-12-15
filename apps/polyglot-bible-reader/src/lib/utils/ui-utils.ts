import { resolve } from "$app/paths";
import { page } from "$app/state";
export function jumpToDiv(divId = '') {

    document.location = document.location.toString().split('#')[0] + '#' + divId;

}

export function getBaseurl(): string {
    if (typeof window !== 'undefined' && window.location) {
        const origin = window.location.origin;
        const resolvedPath = resolve('/');
        return `${origin}${resolvedPath.endsWith('/') ? resolvedPath : resolvedPath + '/'}`;
    }
    try {
        if (page?.url && page.url.protocol !== 'a:') {
            const port = page.url.port ? `:${page.url.port}` : '';
            const origin = `${page.url.protocol}//${page.url.hostname}${port}`;
            const resolvedPath = resolve('/');
            return `${origin}${resolvedPath.endsWith('/') ? resolvedPath : resolvedPath + '/'}`;
        }
    } catch {
        // Outside component render context (e.g. unit tests or server load)
    }
    const resolvedPath = resolve('/');
    return resolvedPath.endsWith('/') ? resolvedPath : resolvedPath + '/';
}
/**
 * Returns the bottom coordinate (in viewport pixels) of any visible sticky
 * reader headers (`#site-header`, `#grid-header`) so viewport visibility
 * calculations do not treat elements hidden behind sticky headers as visible.
 */
export function getStickyHeaderBottom(): number {
    if (typeof document === 'undefined' || typeof window === 'undefined') return 0;
    let bottom = 0;
    for (const id of ['site-header', 'grid-header']) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.height > 0 && rect.bottom > bottom && rect.top < window.innerHeight) {
            bottom = rect.bottom;
        }
    }
    return bottom;
}

/**
 * Finds the top-most `.verse-card` element that is completely visible in the
 * viewport (not clipped by sticky headers at the top or by the bottom edge),
 * returning its verse key (e.g. `"1"` from `id="verse-1"`).
 *
 * Falls back to the top-most verse starting in view, or the first verse
 * intersecting the visible viewport, when a single verse is taller than the
 * remaining viewport.
 */
export function findTopmostVisibleVerseKey(): string | null {
    if (typeof document === 'undefined' || typeof window === 'undefined') return null;

    const cards = document.querySelectorAll('div.verse-card[id^="verse-"]');
    const viewportTop = getStickyHeaderBottom();
    const viewportBottom = window.innerHeight;
    const tolerance = 1; // Sub-pixel rounding tolerance

    let bestComplete: Element | null = null;
    let smallestCompleteTop = Infinity;

    let bestTopAligned: Element | null = null;
    let smallestTopAligned = Infinity;

    let firstIntersecting: Element | null = null;

    for (const card of cards) {
        const rect = card.getBoundingClientRect();
        if (rect.height === 0) continue;

        if (rect.top >= viewportTop - tolerance && rect.bottom <= viewportBottom + tolerance) {
            if (rect.top < smallestCompleteTop) {
                smallestCompleteTop = rect.top;
                bestComplete = card;
            }
        } else if (rect.top >= viewportTop - tolerance && rect.top < viewportBottom) {
            if (rect.top < smallestTopAligned) {
                smallestTopAligned = rect.top;
                bestTopAligned = card;
            }
        } else if (!firstIntersecting && rect.bottom > viewportTop && rect.top < viewportBottom) {
            firstIntersecting = card;
        }
    }

    const target = bestComplete ?? bestTopAligned ?? firstIntersecting;
    if (!target?.id) return null;
    const key = target.id.slice('verse-'.length);
    return key || null;
}

// Function to find the topmost <div> matching a CSS query
export  function findTopmostDiv(cssQuery:string): Element|null{
    // Select all matching <div> elements
    const divs = document.querySelectorAll('div' + cssQuery);
    let topmostDiv = null;
    let smallestTop = Infinity;

    // Iterate through the selected <div> elements
    divs.forEach(div => {
        const rect = div.getBoundingClientRect();
        // Check if the current <div> is within the viewport
        if (rect.top >= 0 && rect.bottom <= window.innerHeight) {
            // Update the topmost <div> if this one is higher
            if (rect.top < smallestTop) {
                smallestTop = rect.top;
                topmostDiv = div;
            }
        }
    });

    return topmostDiv; // Return the topmost <div> or null if none found
}

// Usage example
//const topDiv = findTopmostDiv('.my-class'); // Replace '.my-class' with your CSS query
//console.log(topDiv); // Logs the topmost <div> or null
