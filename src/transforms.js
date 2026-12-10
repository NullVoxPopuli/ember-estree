/**
 * Glimmer AST → ESTree transform utilities.
 */

import { glimmerVisitorKeys } from "glimmerust/gjs";

/**
 * Converts between character offsets and line/column positions.
 * Lines are 1-based, columns are 0-based (matching ESTree & Glimmer conventions).
 * Lines end at `\r\n`, `\r`, `\n`, U+2028 and U+2029, as ESLint and
 * glimmerust's `parseFile` end them.
 */
export class DocumentLines {
  constructor(source) {
    this.lineStarts = [0];
    for (let i = 0; i < source.length; i++) {
      const code = source.charCodeAt(i);
      const isBreak =
        code === 10 ||
        (code === 13 && source.charCodeAt(i + 1) !== 10) ||
        code === 0x2028 ||
        code === 0x2029;
      if (isBreak) {
        this.lineStarts.push(i + 1);
      }
    }
  }

  positionToOffset(pos) {
    return this.lineStarts[pos.line - 1] + pos.column;
  }

  offsetToPosition(offset) {
    let lo = 0;
    let hi = this.lineStarts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.lineStarts[mid] <= offset) lo = mid;
      else hi = mid - 1;
    }
    return { line: lo + 1, column: offset - this.lineStarts[lo] };
  }
}

/**
 * Glimmer visitor keys map with "Glimmer" prefix: the `@glimmer/syntax` keys
 * of each type, plus `blockParamNodes` and `parts` on `GlimmerElementNode`,
 * `GlimmerProgram` and `GlimmerTemplate`. glimmerust defines them.
 */
export { glimmerVisitorKeys };

// ── Internal helpers ──────────────────────────────────────────────────

const _parentDesc = { value: null, configurable: true, enumerable: false, writable: true };
export function setParent(node, parent) {
  _parentDesc.value = parent;
  Object.defineProperty(node, "parent", _parentDesc);
}
