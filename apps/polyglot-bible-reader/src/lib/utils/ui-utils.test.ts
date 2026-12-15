import { afterEach, describe, expect, it, vi } from 'vitest';
import { findTopmostVisibleVerseKey, getStickyHeaderBottom } from './ui-utils';

vi.mock('$app/paths', () => ({
	resolve: (p: string) => p
}));

vi.mock('$app/state', () => ({
	page: { url: new URL('http://localhost/') }
}));

interface MockRect {
	top: number;
	bottom: number;
	height: number;
}

function makeEl(id: string, rect: MockRect) {
	return {
		id,
		getBoundingClientRect: () => rect
	};
}

function stubDom(options: {
	innerHeight: number;
	headers?: Record<string, MockRect>;
	cards?: Array<{ id: string; rect: MockRect }>;
}) {
	const headers = options.headers ?? {};
	const cards = (options.cards ?? []).map((c) => makeEl(c.id, c.rect));

	vi.stubGlobal('window', { innerHeight: options.innerHeight });
	vi.stubGlobal('document', {
		getElementById: (id: string) => (headers[id] ? makeEl(id, headers[id]) : null),
		querySelectorAll: (selector: string) =>
			selector === 'div.verse-card[id^="verse-"]' ? cards : []
	});
}

describe('ui-utils viewport verse detection', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('getStickyHeaderBottom returns max bottom of visible sticky headers', () => {
		stubDom({
			innerHeight: 800,
			headers: {
				'site-header': { top: 0, bottom: 72, height: 72 },
				'grid-header': { top: 72, bottom: 130, height: 58 }
			}
		});
		expect(getStickyHeaderBottom()).toBe(130);
	});

	it('getStickyHeaderBottom ignores hidden headers with height 0', () => {
		stubDom({
			innerHeight: 800,
			headers: {
				'site-header': { top: 0, bottom: 72, height: 72 },
				'grid-header': { top: 0, bottom: 0, height: 0 }
			}
		});
		expect(getStickyHeaderBottom()).toBe(72);
	});

	it('findTopmostVisibleVerseKey skips verses cut off by the sticky header or top of viewport', () => {
		stubDom({
			innerHeight: 800,
			headers: {
				'site-header': { top: 0, bottom: 80, height: 80 }
			},
			cards: [
				{ id: 'verse-1', rect: { top: -40, bottom: 60, height: 100 } },
				{ id: 'verse-2', rect: { top: 65, bottom: 165, height: 100 } }, // partially behind sticky header
				{ id: 'verse-3', rect: { top: 170, bottom: 270, height: 100 } }, // first completely in view
				{ id: 'verse-4', rect: { top: 275, bottom: 375, height: 100 } }
			]
		});

		expect(findTopmostVisibleVerseKey()).toBe('3');
	});

	it('findTopmostVisibleVerseKey falls back to top-aligned tall verse if no verse fits completely', () => {
		stubDom({
			innerHeight: 500,
			headers: {
				'site-header': { top: 0, bottom: 80, height: 80 }
			},
			cards: [
				{ id: 'verse-1', rect: { top: 20, bottom: 120, height: 100 } }, // cut off by sticky header
				{ id: 'verse-2', rect: { top: 130, bottom: 650, height: 520 } } // taller than remaining viewport
			]
		});

		expect(findTopmostVisibleVerseKey()).toBe('2');
	});

	it('findTopmostVisibleVerseKey returns null when no verse cards exist', () => {
		stubDom({ innerHeight: 800, cards: [] });
		expect(findTopmostVisibleVerseKey()).toBeNull();
	});
});
