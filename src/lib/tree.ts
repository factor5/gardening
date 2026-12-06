/** Locations form a tree (zone → row → position). */

export interface TreeNode {
	id: number;
	parentId: number | null;
	name: string;
	sortOrder: number;
}

/** Depth-first order with depth, for an indented list or select. Orphans go to the top level. */
export function flattenTree<T extends TreeNode>(nodes: T[]): (T & { depth: number })[] {
	const ids = new Set(nodes.map((n) => n.id));
	const children = new Map<number | null, T[]>();
	for (const n of nodes) {
		const parent = n.parentId !== null && ids.has(n.parentId) ? n.parentId : null;
		const list = children.get(parent) ?? [];
		list.push(n);
		children.set(parent, list);
	}
	for (const list of children.values()) {
		list.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, 'bg'));
	}
	const out: (T & { depth: number })[] = [];
	const seen = new Set<number>();
	const walk = (parent: number | null, depth: number) => {
		for (const n of children.get(parent) ?? []) {
			if (seen.has(n.id)) continue;
			seen.add(n.id);
			out.push({ ...n, depth });
			walk(n.id, depth + 1);
		}
	};
	walk(null, 0);
	return out;
}

/** Ids of a node and everything under it: these cannot become its parent. */
export function descendantsOf(nodes: TreeNode[], id: number): Set<number> {
	const result = new Set([id]);
	let added = true;
	while (added) {
		added = false;
		for (const n of nodes) {
			if (n.parentId !== null && result.has(n.parentId) && !result.has(n.id)) {
				result.add(n.id);
				added = true;
			}
		}
	}
	return result;
}

/** "Zone › Row" path of a node. */
export function pathOf(nodes: TreeNode[], id: number): string {
	const byId = new Map(nodes.map((n) => [n.id, n]));
	const parts: string[] = [];
	const seen = new Set<number>();
	let current = byId.get(id);
	while (current && !seen.has(current.id)) {
		seen.add(current.id);
		parts.unshift(current.name);
		current = current.parentId !== null ? byId.get(current.parentId) : undefined;
	}
	return parts.join(' › ');
}
