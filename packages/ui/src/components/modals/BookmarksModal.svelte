<script lang="ts">
	import Modal2 from '../controls/Modal2.svelte';

	export interface BookmarkItem {
		id: string;
		label: string;
		sublabel?: string;
		note?: string;
		createdAt: number;
	}

	interface Props {
		open?: boolean;
		title?: string;
		bookmarks: BookmarkItem[];
		currentLocationLabel: string;
		currentLocationSublabel?: string;
		onAdd: (note?: string) => void;
		onSelect: (id: string) => void;
		onRemove: (id: string) => void;
		onUpdateNote?: (id: string, note?: string) => void;
		onClose?: () => void;
	}

	let {
		open = $bindable(false),
		title = 'Bookmarks',
		bookmarks = [],
		currentLocationLabel,
		currentLocationSublabel = '',
		onAdd,
		onSelect,
		onRemove,
		onUpdateNote,
		onClose
	}: Props = $props();

	let noteInput = $state('');
	let editingId = $state<string | null>(null);
	let editingNote = $state('');

	function startEditing(bm: BookmarkItem) {
		editingId = bm.id;
		editingNote = bm.note ?? '';
	}

	function cancelEditing() {
		editingId = null;
		editingNote = '';
	}

	function saveEditing(id: string) {
		onUpdateNote?.(id, editingNote.trim() || undefined);
		editingId = null;
		editingNote = '';
	}

	function handleEditKeyDown(e: KeyboardEvent, id: string) {
		if (e.key === 'Enter') {
			e.preventDefault();
			saveEditing(id);
		} else if (e.key === 'Escape') {
			e.preventDefault();
			e.stopPropagation();
			cancelEditing();
		}
	}

	function handleAdd() {
		const trimmed = noteInput.trim();
		onAdd(trimmed || undefined);
		noteInput = '';
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			e.preventDefault();
			handleAdd();
		}
	}

	function handleSelect(id: string) {
		onSelect(id);
		open = false;
		onClose?.();
	}

	function formatTimestamp(ts: number): string {
		try {
			return new Date(ts).toLocaleDateString(undefined, {
				month: 'short',
				day: 'numeric',
				year: 'numeric'
			});
		} catch {
			return '';
		}
	}
</script>

<Modal2
	bind:showModal={open}
	onclose={() => onClose?.()}
	showFooter={false}
	showMaximize={false}
	maxWidth="max-w-xl"
>
	<div class="bookmarks-panel flex flex-col max-h-[80vh]" role="dialog" aria-label={title}>
		<!-- Header -->
		<div class="border-b border-rule/50 p-4 pr-12">
			<h2 class="text-lg font-bold text-ink flex items-center gap-2">
				<span>🔖</span>
				<span>{title}</span>
				{#if bookmarks.length > 0}
					<span class="rounded-full bg-rule/40 px-2 py-0.5 text-xs font-semibold text-ink-soft">
						{bookmarks.length}
					</span>
				{/if}
			</h2>
			<p class="text-xs text-ink-soft mt-0.5">
				Saved locally in your browser. Click any bookmark to jump back to that passage.
			</p>
		</div>

		<!-- Add Current Location -->
		<div class="border-b border-rule/50 p-4 bg-rule/10 space-y-2.5">
			<div class="flex items-center justify-between gap-2 flex-wrap">
				<div class="min-w-0">
					<div class="text-[11px] uppercase tracking-wider font-semibold text-ink-soft">
						Current Location
					</div>
					<div class="text-sm font-bold text-ink truncate">
						{currentLocationLabel}
					</div>
					{#if currentLocationSublabel}
						<div class="text-xs text-ink-soft truncate">
							{currentLocationSublabel}
						</div>
					{/if}
				</div>
				<button
					type="button"
					onclick={handleAdd}
					class="shrink-0 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer transition-colors"
				>
					+ Add Bookmark
				</button>
			</div>
			<input
				type="text"
				bind:value={noteInput}
				onkeydown={handleKeyDown}
				placeholder="Optional short note (e.g. stopped here, key passage)..."
				aria-label="Bookmark note"
				class="w-full rounded-lg border border-rule bg-page px-3 py-1.5 text-xs text-ink placeholder:text-ink-soft/70 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
			/>
		</div>

		<!-- Bookmarks List -->
		<div class="flex-1 overflow-y-auto p-4 space-y-2">
			{#if bookmarks.length === 0}
				<div class="py-8 text-center text-xs text-ink-soft">
					No bookmarks yet. Click <strong class="text-ink">+ Add Bookmark</strong> above to save your current reading position.
				</div>
			{:else}
				{#each bookmarks as bm (bm.id)}
					<div class="group flex items-start justify-between gap-2 rounded-xl border border-rule/50 bg-page p-3 hover:border-blue-500/50 transition-colors">
						<div class="flex-1 min-w-0">
							<button
								type="button"
								onclick={() => handleSelect(bm.id)}
								class="w-full text-left cursor-pointer"
							>
								<div class="flex items-center gap-2 flex-wrap">
									<span class="text-sm font-bold text-ink group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
										{bm.label}
									</span>
									{#if bm.sublabel}
										<span class="rounded bg-rule/30 px-1.5 py-0.5 text-[11px] font-medium text-ink-soft">
											{bm.sublabel}
										</span>
									{/if}
								</div>
								{#if bm.note && editingId !== bm.id}
									<p class="mt-1 text-xs text-ink-soft break-words">
										{bm.note}
									</p>
								{/if}
								<div class="mt-1 text-[10px] text-ink-soft/70">
									Saved {formatTimestamp(bm.createdAt)}
								</div>
							</button>
							{#if editingId === bm.id}
								<div class="mt-2 flex items-center gap-1.5">
									<input
										type="text"
										bind:value={editingNote}
										onkeydown={(e) => handleEditKeyDown(e, bm.id)}
										placeholder="Enter note (leave empty to clear)..."
										aria-label="Edit bookmark note"
										class="flex-1 min-w-0 rounded-lg border border-rule bg-page px-2.5 py-1 text-xs text-ink placeholder:text-ink-soft/70 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
									/>
									<button
										type="button"
										onclick={() => saveEditing(bm.id)}
										class="shrink-0 rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
									>
										Save
									</button>
									<button
										type="button"
										onclick={cancelEditing}
										class="shrink-0 rounded-lg border border-rule px-2 py-1 text-xs font-medium text-ink-soft hover:bg-rule/40 cursor-pointer"
									>
										Cancel
									</button>
								</div>
							{/if}
						</div>
						<div class="flex items-center gap-1 shrink-0">
							{#if onUpdateNote && editingId !== bm.id}
								<button
									type="button"
									onclick={() => startEditing(bm)}
									aria-label="Edit note for {bm.label}"
									title="Edit note"
									class="rounded-lg p-1.5 text-xs text-ink-soft hover:bg-rule/40 hover:text-ink cursor-pointer transition-colors"
								>
									✏️
								</button>
							{/if}
							<button
								type="button"
								onclick={() => onRemove(bm.id)}
								aria-label="Delete bookmark {bm.label}"
								title="Delete bookmark"
								class="rounded-lg p-1.5 text-xs text-ink-soft hover:bg-red-500/10 hover:text-red-600 cursor-pointer transition-colors"
							>
								✕
							</button>
						</div>
					</div>
				{/each}
			{/if}
		</div>
	</div>
</Modal2>
