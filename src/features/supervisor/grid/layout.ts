import type { GridNode, NodeId } from '@/types';
export type LayoutMode = 'radial' | 'stacked';
export interface PositionedNode { readonly id: NodeId; readonly x: number; readonly y: number; readonly r: number; readonly labelY: number }
export interface GraphLayout { readonly mode: LayoutMode; readonly width: number; readonly height: number; readonly center: PositionedNode; readonly children: readonly PositionedNode[]; readonly national: boolean }
const NATIONAL = { width: 1320, height: 1180, left: 150, top: 150, columnGap: 320, rowGap: 150, radius: 43 } as const;
const RADIAL = { centerR: 62, areaR: 54, houseR: 38 } as const;
const STACKED = { width: 360, cx: 180, centerY: 58, centerR: 40, firstRowY: 214, rowGap: 152, columns: [92, 268], areaR: 36, houseR: 32 } as const;
export function computeLayout(focus: GridNode, children: readonly GridNode[], mode: LayoutMode): GraphLayout {
  if (focus.level === 'country' && mode === 'radial') {
    const positioned = children.map((child, index): PositionedNode => { const zoneIndex = index < 11 ? index : index < 18 ? index - 11 : index - 18; const row = index < 11 ? Math.floor(zoneIndex / 4) : index < 18 ? 3 + Math.floor(zoneIndex / 4) : 5 + Math.floor(zoneIndex / 4); const column = zoneIndex % 4; const x = NATIONAL.left + column * NATIONAL.columnGap; const y = NATIONAL.top + row * NATIONAL.rowGap; return { id: child.id, x, y, r: NATIONAL.radius, labelY: y + NATIONAL.radius + 25 }; });
    return { mode, width: NATIONAL.width, height: NATIONAL.height, national: true, center: { id: focus.id, x: NATIONAL.width / 2, y: 48, r: 28, labelY: 0 }, children: positioned };
  }
  if (mode === 'radial') {
    const count = children.length; const ring = count > 12 ? 350 : count > 8 ? 300 : 235; const width = ring > 300 ? 1200 : 1080; const height = ring > 300 ? 1040 : 900; const cx = width / 2; const cy = height / 2 - 10; const start = count === 2 ? Math.PI : -Math.PI / 2;
    const positioned = children.map((child, index): PositionedNode => { const angle = start + (2 * Math.PI * index) / Math.max(1, count); const r = child.level === 'house' ? RADIAL.houseR : RADIAL.areaR; const x = cx + ring * Math.cos(angle); const y = cy + ring * Math.sin(angle); const above = y < cy - 1; const labelY = above ? y - r - (child.level === 'house' ? 30 : 38) : y + r + (child.level === 'house' ? 22 : 30); return { id: child.id, x: round(x), y: round(y), r, labelY: round(labelY) }; });
    return { mode, width, height, national: false, center: { id: focus.id, x: cx, y: cy, r: RADIAL.centerR, labelY: cy + RADIAL.centerR + 26 }, children: positioned };
  }
  const positioned = children.map((child, index): PositionedNode => { const column = STACKED.columns[index % 2] ?? STACKED.cx; const row = Math.floor(index / 2); const r = child.level === 'house' ? STACKED.houseR : STACKED.areaR; const y = STACKED.firstRowY + row * STACKED.rowGap; return { id: child.id, x: children.length === 1 ? STACKED.cx : column, y, r, labelY: y + r + 22 }; });
  const rows = Math.max(1, Math.ceil(children.length / 2));
  return { mode, width: STACKED.width, height: STACKED.firstRowY + (rows - 1) * STACKED.rowGap + 90, national: false, center: { id: focus.id, x: STACKED.cx, y: STACKED.centerY, r: STACKED.centerR, labelY: STACKED.centerY + STACKED.centerR + 22 }, children: positioned };
}
function round(value: number): number { return Math.round(value * 10) / 10; }
export function edgePath(layout: GraphLayout, child: PositionedNode): string {
  const { center } = layout;
  if (layout.national) { const startY = center.y + center.r + 10; const endY = child.y - child.r - 7; const spineX = layout.width / 2; return 'M ' + spineX.toFixed(1) + ' ' + startY.toFixed(1) + ' L ' + spineX.toFixed(1) + ' 95 L ' + child.x.toFixed(1) + ' 95 L ' + child.x.toFixed(1) + ' ' + endY.toFixed(1); }
  const dx = child.x - center.x; const dy = child.y - center.y; const distance = Math.hypot(dx, dy) || 1; const sx = center.x + (dx / distance) * center.r; const sy = center.y + (dy / distance) * center.r; const ex = child.x - (dx / distance) * (child.r + 8); const ey = child.y - (dy / distance) * (child.r + 8);
  if (layout.mode === 'radial') return 'M ' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ' L ' + ex.toFixed(1) + ' ' + ey.toFixed(1);
  const top = (center.y + center.r).toFixed(1); if (Math.abs(child.x - center.x) < 1) return 'M ' + center.x.toFixed(1) + ' ' + top + ' L ' + center.x.toFixed(1) + ' ' + (child.y - child.r - 8).toFixed(1); const branchEnd = child.x < center.x ? child.x + child.r + 8 : child.x - child.r - 8; return 'M ' + center.x.toFixed(1) + ' ' + top + ' L ' + center.x.toFixed(1) + ' ' + child.y.toFixed(1) + ' L ' + branchEnd.toFixed(1) + ' ' + child.y.toFixed(1);
}
export function findOverlaps(layout: GraphLayout, labelWidth: number, labelHeight: number): string[] {
  const nodes = layout.national ? layout.children : [layout.center, ...layout.children];
  const boxes = nodes.map(node => ({ id: node.id, left: Math.min(node.x - node.r - 8, node.x - labelWidth / 2), right: Math.max(node.x + node.r + 8, node.x + labelWidth / 2), top: Math.min(node.y - node.r - 8, node.labelY - 16), bottom: Math.max(node.y + node.r + 8, node.labelY + labelHeight) }));
  const problems: string[] = []; for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) { const a = boxes[i]; const b = boxes[j]; if (a !== undefined && b !== undefined && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) problems.push(a.id + '×' + b.id); } return problems;
}