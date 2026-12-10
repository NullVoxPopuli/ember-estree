export interface Position {
  line: number;
  column: number;
}

export interface ASTNode {
  type: string;
  start?: number;
  end?: number;
  [key: string]: unknown;
}

export interface ParseError {
  message: string;
  severity?: string;
  [key: string]: unknown;
}

/**
 * A template syntax error. Handlebars parse errors only have a name and a
 * message. Errors with a location also have their range and line and column
 * in the whole file.
 */
export interface TemplateError {
  name: string;
  message: string;
  code?: string;
  range?: [number, number];
  start?: number;
  end?: number;
  loc?: { start: Position; end: Position };
}

export interface FileNode extends ASTNode {
  type: "File";
  program: ASTNode;
  comments: ASTNode[];
  /**
   * Syntax errors in the JS/TS. The tree still covers the rest of the file,
   * and a node that stands in for code that could not be parsed has
   * `recovered: "missing"` or `recovered: "bogus"`.
   */
  errors: ParseError[];
  /** Syntax errors from every template in the file. */
  templateErrors: TemplateError[];
}

export interface TemplateResult {
  ast: ASTNode;
  comments: ASTNode[];
  errors: TemplateError[];
}

export interface VisitorPath {
  node: ASTNode;
  parent: ASTNode | null;
  parentPath: VisitorPath | null;
}

export interface ParseOptions {
  /**
   * Decides the language. It must end in `.gjs`, `.js`, `.mjs` or `.cjs`
   * (JavaScript), `.gts`, `.ts`, `.mts` or `.cts` (TypeScript), or `.hbs` (a
   * template, as with `templateOnly`); any other name throws a `TypeError`.
   * Without it the file is parsed as TypeScript, and a warning is logged
   * once.
   */
  filePath?: string;
  /**
   * Parse the source as one Glimmer template, for `.hbs` files. A `filePath`
   * that ends in `.hbs` does the same. The result is
   * `{ ast, comments, errors }`: the `GlimmerTemplate`, its comment nodes in
   * source order, and its syntax errors.
   */
  templateOnly?: boolean;
  /**
   * Custom JS/TS parser. Called with the placeholder JS string
   * (templates replaced with `void `...`` expressions, or `static{`...`}`
   * blocks for class members, of equal length).
   * Must return at least `{ ast }`.
   */
  parser?: (placeholderJS: string) => { ast: ASTNode; [key: string]: unknown };
  /**
   * Callbacks fired on each node during traversal — outer JS/TS nodes AND
   * spliced Glimmer subtrees — so callers can gather information or mutate
   * the tree in a single pass.
   *
   * Pass either a plain handler map, or a factory `(outerAst) => handlers`
   * that's called once after parsing, before the walk, when you need a view
   * of the tree up front. With a custom `parser` the factory sees the tree
   * before the templates are spliced in.
   *
   * The pseudo-type `GlimmerBlockParams` fires on any node that carries
   * a `blockParams` array.
   */
  visitors?: VisitorMap | ((outerAst: ASTNode) => VisitorMap | null | undefined);
}

export type VisitorMap = {
  [nodeType: string]: (node: ASTNode, path: VisitorPath) => void;
};

/** Lines and columns of a source, with lines that end at `\r\n`, `\r`, `\n`, U+2028 and U+2029. */
export class DocumentLines {
  constructor(source: string);
  positionToOffset(pos: Position): number;
  offsetToPosition(offset: number): Position;
}

export function toTree(source: string, options?: ParseOptions): FileNode | TemplateResult;
export function parse(source: string, options?: ParseOptions): FileNode | TemplateResult;
export function print(node: ASTNode): string;

/**
 * Values a builder template can interpolate: AST nodes are printed,
 * arrays are comma-separated, strings and other primitives are inserted
 * verbatim.
 */
export type BuilderValue = string | number | boolean | ASTNode | BuilderValue[];

export function statement(strings: TemplateStringsArray, ...values: BuilderValue[]): ASTNode;
export function statements(strings: TemplateStringsArray, ...values: BuilderValue[]): ASTNode[];

export const glimmerVisitorKeys: Record<string, string[]>;
