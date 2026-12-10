/**
 * The Strategy:
 *
 * Default path: glimmerust's `parseFile` returns the whole tree, with each
 * template already a Glimmer subtree. ember-estree then walks the JS/TS part
 * to link each GlimmerTemplate to its JS parent and run visitors. With
 * `tokens`, parseFile also gives the token list of the whole file.
 *
 * Custom parser path:
 * 1. find the <template>...</template> regions (glimmerust's findTemplateTags)
 * 2. create placeholder JS for the template regions (backtick/static-block, same char length)
 * 3. parse the placeholder JS with the custom parser
 * 4. splice in the GlimmerTemplates (and their tokens) that glimmerust's
 *    parseFile builds, invoking visitors during traversal
 * 5. Merge Glimmer visitor keys into the result
 */

import { fileVisitorKeys, findTemplateTags, parseFile } from "glimmerust/gjs";

import { glimmerVisitorKeys, setParent } from "./transforms.js";

// Base visitor-keys map for the outer-AST walk: glimmerust's keys for every
// node type parseFile gives (oxc-parser's keys for ESTree and TS, and the
// Glimmer keys), plus the `File` wrapper. Used to iterate only declared
// child slots instead of every enumerable property on every node.
//
// When `options.parser` returns `visitorKeys`, callers merge on top — but if
// their parser's AST is oxc-compatible, this base is already sufficient.
const DEFAULT_VISITOR_KEYS = {
  ...fileVisitorKeys,
  File: ["program"],
};

let hasWarnedAboutMissingFilePath = false;

/**
 * Pick the file name glimmerust uses to choose between JavaScript and
 * TypeScript. glimmerust accepts names that end in `.gjs`, `.js`, `.mjs`,
 * `.cjs`, `.gts`, `.ts`, `.mts` or `.cts`, and throws a TypeError for any
 * other name. Without a `filePath` the file is parsed as TypeScript, with a
 * warning the first time.
 *
 * @param {string} [filePath]
 * @return {string}
 */
function getGlimmerustFilename(filePath) {
  if (filePath) return filePath;
  if (!hasWarnedAboutMissingFilePath) {
    hasWarnedAboutMissingFilePath = true;
    console.warn(
      "ember-estree: pass a filePath to toTree. Without one, the file is parsed as TypeScript.",
    );
  }
  return "input.gts";
}

// Swap `oldNode` for `newNode` in whichever slot of `parent` currently holds it.
// Used to splice a GlimmerTemplate directly into the outer AST without
// allocating new ancestor objects — keeps WeakMap-keyed data (scope manager,
// esTreeNodeToTSNodeMap) attached to the existing nodes.
function replaceInParent(parent, oldNode, newNode) {
  for (const key of Object.keys(parent)) {
    const v = parent[key];
    if (v === oldNode) {
      parent[key] = newNode;
      return true;
    }
    if (Array.isArray(v)) {
      const idx = v.indexOf(oldNode);
      if (idx !== -1) {
        v[idx] = newNode;
        return true;
      }
    }
  }
  return false;
}

// Node types that placeholders parse into (backtick/static-block format)
const PLACEHOLDER_TYPES = new Set([
  "ExpressionStatement",
  "StaticBlock",
  "UnaryExpression",
  "ExportDefaultDeclaration",
]);

/**
 * Resolve user visitors against the outer AST. A plain object is used
 * as-is; a factory is called once so callers can introspect the tree before
 * the walk. Default to `{}` so dispatch can be a bare `visitors[type]` lookup
 * without null-guards.
 */
function resolveVisitors(visitorsOption, outerAst) {
  return typeof visitorsOption === "function"
    ? (visitorsOption(outerAst) ?? {})
    : (visitorsOption ?? {});
}

/**
 * Parse Ember source and return an ESTree-compatible AST.
 *
 * @param {string} source
 * @param {object} [options]
 * @param {string}  [options.filePath] - File path for language detection. It must end in `.gjs`,
 *   `.js`, `.mjs` or `.cjs` (JavaScript) or `.gts`, `.ts`, `.mts` or `.cts` (TypeScript); any
 *   other name throws a TypeError. Without it the file is parsed as TypeScript, with a warning.
 * @param {boolean} [options.tokens] - Generate a flat token stream on the AST (needed by ESLint; skipped by default)
 * @param {boolean} [options.templateOnly] - Parse as raw Glimmer template content (for .hbs). A
 *   `filePath` that ends in `.hbs` does the same. Returns `{ ast, comments, errors }`.
 * @param {function} [options.parser] - Custom JS/TS parser: (placeholderJS) => { ast, scopeManager?, visitorKeys?, services?, ... }.
 *   Recommended to return `visitorKeys` describing the parser's AST; when omitted, oxc-parser's
 *   keys (from glimmerust) are used (fine for oxc-compatible ASTs, incomplete for parsers that emit bespoke node types).
 * @param {object|function} [options.visitors] - Either a map of `{ [Type]: (node, path) => void }`
 *   handlers, or a factory `(outerAst) => handlers` invoked once after parsing to give callers
 *   a view of the tree before the walk. With a custom parser the factory sees the tree before
 *   template splicing. Handlers fire on every node during traversal — outer JS/TS nodes AND
 *   Glimmer subtrees — in a single pass.
 *   The pseudo-type `GlimmerBlockParams` fires on any node that carries `blockParams`.
 * @return {object}
 */
export function toTree(source, options = {}) {
  if (options.templateOnly || options.filePath?.endsWith(".hbs")) {
    return toTemplateTree(source, options);
  }

  if (options.parser) {
    return toTreeWithCustomParser(source, options);
  }

  return toTreeWithGlimmerust(source, options);
}

/**
 * Template path, for `.hbs` files. parseFile reads the whole source as one
 * template. Return the GlimmerTemplate, its comment nodes in source order,
 * and its errors, as this path always has.
 */
function toTemplateTree(source, options) {
  const filename = options.filePath?.endsWith(".hbs") ? options.filePath : "input.hbs";
  const file = parseFile(source, { filename, tokens: !!options.tokens });
  const ast = file.program.body[0];
  setParent(ast, null);
  return { ast, comments: file.comments, errors: file.templateErrors };
}

/**
 * Default path. parseFile gives the whole tree, and with `tokens` the token
 * list of the whole file as `program.tokens` and each GlimmerTemplate's part
 * of it as its `tokens`. It leaves out the `parent` link of each
 * GlimmerTemplate, so add that here, and run the caller's visitors.
 */
function toTreeWithGlimmerust(source, options) {
  const file = parseFile(source, {
    filename: getGlimmerustFilename(options.filePath),
    tokens: !!options.tokens,
  });

  const visitors = resolveVisitors(options.visitors, file);
  const hasVisitors = Object.keys(visitors).length > 0;
  // A file with no `<template` text has no GlimmerTemplate to find.
  const mayHaveTemplates = source.includes("<template");
  if (!mayHaveTemplates && !hasVisitors) return file;

  // Guard against dispatching a handler twice on the same node.
  // Visitors that relocate nodes (e.g. moving Glimmer comments into
  // `program.comments`) would otherwise fire a second time when the walk
  // reaches the new location.
  const seen = new WeakSet();

  function walkWithKeys(node, parentPath) {
    const path = { node, parent: parentPath?.node ?? null, parentPath };

    if (node.type === "GlimmerTemplate" && !seen.has(node)) {
      setParent(node, path.parent);
      // Without visitors, nothing below a template needs a visit.
      if (!hasVisitors) return;
    }

    if (hasVisitors && !seen.has(node)) {
      seen.add(node);
      const handler = visitors[node.type];
      if (handler) handler(node, path);
      if ("blockParams" in node && visitors.GlimmerBlockParams) {
        visitors.GlimmerBlockParams(node, path);
      }
    }

    const keys = DEFAULT_VISITOR_KEYS[node.type];
    if (!keys) return;
    for (const key of keys) {
      const child = node[key];
      if (!child) continue;
      if (Array.isArray(child)) {
        for (const item of child) {
          if (item && typeof item === "object" && item.type) {
            walkWithKeys(item, path);
          }
        }
      } else if (typeof child === "object" && child.type) {
        walkWithKeys(child, path);
      }
    }
  }

  walkWithKeys(file, null);
  return file;
}

/**
 * The GlimmerTemplates of a parseFile result by their start, found by
 * walking its tree with glimmerust's visitor keys.
 */
function getTemplatesByStart(file) {
  const templatesByStart = new Map();
  function visit(node) {
    if (node.type === "GlimmerTemplate") {
      templatesByStart.set(node.start, node);
      return;
    }
    const keys = fileVisitorKeys[node.type];
    if (!keys) return;
    for (const key of keys) {
      const child = node[key];
      if (!child) continue;
      if (Array.isArray(child)) {
        for (const item of child) {
          if (item && typeof item === "object" && item.type) visit(item);
        }
      } else if (typeof child === "object" && child.type) {
        visit(child);
      }
    }
  }
  visit(file.program);
  return templatesByStart;
}

/**
 * Custom parser path. Replace each template with a placeholder of the same
 * length, parse that with the caller's parser, then splice in the
 * GlimmerTemplate that parseFile builds for each template, with its tokens.
 * The caller's nodes stay the same objects, as its scope manager and parser
 * services are keyed on them.
 */
function toTreeWithCustomParser(source, options) {
  const generateTokens = !!options.tokens;
  const filename = getGlimmerustFilename(options.filePath);

  // findTemplateTags never throws on a syntax error. A tag with no closing
  // tag is left out, so the custom parser sees it and reports the error.
  const { templates: parseResults } = findTemplateTags(source, { filename });
  let js = toPlaceholderJS(source, parseResults);

  let result = options.parser(js);
  if (!result.ast) {
    result = { ast: result };
  }

  const visitors = resolveVisitors(options.visitors, result.ast);
  const hasVisitors = Object.keys(visitors).length > 0;
  // Guard against dispatching a handler twice on the same node.
  // Visitors that relocate nodes (e.g. moving Glimmer comments into
  // `program.comments`) would otherwise fire a second time when the walk
  // reaches the new location.
  const seen = new WeakSet();
  const hasTemplates = parseResults.length > 0;

  // Nothing to walk — attach visitor keys and return.
  if (!hasTemplates && !hasVisitors) {
    result.visitorKeys = { ...result.visitorKeys, ...glimmerVisitorKeys };
    result.templateErrors = [];
    return result;
  }

  // parseFile builds each template's Glimmer tree, errors and, with
  // `tokens`, its tokens from `<template>` to `</template>`. Its JS tree is
  // not used, as the caller's parser builds that.
  const templatesByStart = hasTemplates
    ? getTemplatesByStart(parseFile(source, { filename, tokens: generateTokens }))
    : null;
  const templateInfos = [];
  // Syntax errors from every template, with ranges in the whole file.
  const templateErrors = [];
  const templateRangeByStart = hasTemplates
    ? new Map(parseResults.map((r) => [r.range.startUtf16Codepoint, r]))
    : null;

  // Take the GlimmerTemplate of a matched placeholder node.
  // `placeholderNode` is the original JS/TS node being swapped out; we stash
  // it on templateInfos so consumers can forward its parser-services mapping
  // (e.g. esTreeNodeToTSNodeMap) onto the GlimmerTemplate that replaces it.
  function processPlaceholder(parseResult, placeholderNode) {
    const fullRange = [parseResult.range.startUtf16Codepoint, parseResult.range.endUtf16Codepoint];
    const ast = templatesByStart.get(fullRange[0]);
    templateErrors.push(...ast.errors);
    templateInfos.push({ utf16Range: fullRange, ast, placeholder: placeholderNode });
    return ast;
  }

  // Check if a node matches a template range, and parseFile has its template.
  function matchPlaceholder(node) {
    let range = node.range || [node.start, node.end];
    if (node.type === "ExportDefaultDeclaration" && node.declaration) {
      const decl = node.declaration;
      range = decl.range || [decl.start, decl.end];
    }
    const parseResult = templateRangeByStart.get(range[0]);
    if (
      !parseResult ||
      !templatesByStart.has(range[0]) ||
      (parseResult.range.endUtf16Codepoint !== range[1] &&
        parseResult.range.endUtf16Codepoint !== range[1] + 1)
    ) {
      return null;
    }
    return parseResult;
  }

  // Walk the outer AST keyed on visitorKeys — iterating only declared child
  // slots instead of every enumerable property on every node. Custom parsers
  // may supply their own keys; those override the defaults for types they
  // recognise, and Glimmer keys stay on top for the spliced subtrees.
  const allVisitorKeys = result.visitorKeys
    ? { ...DEFAULT_VISITOR_KEYS, ...result.visitorKeys, ...glimmerVisitorKeys }
    : DEFAULT_VISITOR_KEYS;

  function walkWithKeys(node, parentPath) {
    if (!node || !node.type) return;

    const path = { node, parent: parentPath?.node ?? null, parentPath };

    if (hasTemplates && PLACEHOLDER_TYPES.has(node.type)) {
      const parseResult = matchPlaceholder(node);
      if (parseResult && node.type === "ExportDefaultDeclaration") {
        // `export default <template>...</template>`: keep the export wrapper
        // and splice its declaration, so the tree (and `print`) still carry
        // the `export default`.
        const ast = processPlaceholder(parseResult, node.declaration);
        node.declaration = ast;
        setParent(ast, node);
        if (hasVisitors && !seen.has(node)) {
          seen.add(node);
          const handler = visitors[node.type];
          if (handler) handler(node, path);
          walkWithKeys(ast, path);
        }
        return;
      } else if (parseResult) {
        // Splice in place: write the GlimmerTemplate directly into the parent's
        // slot instead of allocating new ancestor objects. This preserves node
        // identity for every ancestor, which matters for WeakMap-keyed data
        // held by custom parsers (scope manager, esTreeNodeToTSNodeMap).
        const ast = processPlaceholder(parseResult, node);
        const parent = parentPath?.node ?? null;
        if (parent) replaceInParent(parent, node, ast);
        setParent(ast, parent);
        // Recurse into the Glimmer subtree so visitors fire on its nodes too.
        // The Glimmer root's parentPath reflects its true JS parent — the
        // placeholder (`void` expression / StaticBlock) is an internal artifact.
        if (hasVisitors) walkWithKeys(ast, parentPath);
        return;
      }
    }

    if (hasVisitors && !seen.has(node)) {
      seen.add(node);
      const handler = visitors[node.type];
      if (handler) handler(node, path);
      if ("blockParams" in node && visitors.GlimmerBlockParams) {
        visitors.GlimmerBlockParams(node, path);
      }
    }

    const keys = allVisitorKeys[node.type];
    if (!keys) return;
    for (const key of keys) {
      const child = node[key];
      if (!child) continue;
      if (Array.isArray(child)) {
        for (const item of child) {
          if (item && typeof item === "object" && item.type) {
            walkWithKeys(item, path);
          }
        }
      } else if (typeof child === "object" && child.type) {
        walkWithKeys(child, path);
      }
    }
  }

  walkWithKeys(result.ast, null);

  // Splice template tokens into the AST token stream.
  //
  // `tokens` is the flat lexed stream (keywords, punctuators, identifiers,
  // literals) that ESLint, formatters, and source-map tooling consume —
  // `SourceCode.getTokens()` reads it directly.
  //
  // We replaced each <template>...</template> region with a backtick
  // placeholder before handing the source to the JS/TS parser, so the
  // parser's tokens for those ranges describe the placeholder, not the
  // real source. Here we swap them out for the template's own tokens from
  // parseFile: the `<template>` Punctuator, the tokens of its content, and
  // the `</template>` Punctuator, so consumers see a position-accurate
  // token stream matching the original source byte-for-byte across JS and
  // Glimmer regions.
  //
  // Tokens are sorted by range, so use binary search for O(log n) lookup.
  // Only splice if the caller asked for tokens — otherwise `ti.ast.tokens`
  // wasn't built by parseFile, and a custom parser may still
  // have returned its own token stream we shouldn't touch.
  const astRoot = result.ast.program || result.ast;
  if (generateTokens && astRoot.tokens) {
    for (const ti of templateInfos) {
      const [tStart, tEnd] = ti.utf16Range;
      const tokens = astRoot.tokens;
      // Binary search for first token with range[0] >= tStart
      let lo = 0;
      let hi = tokens.length;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (tokens[mid].range[0] < tStart) lo = mid + 1;
        else hi = mid;
      }
      const firstIdx = lo;
      if (firstIdx >= tokens.length || tokens[firstIdx].range[0] >= tEnd) continue;
      let lastIdx = firstIdx;
      while (lastIdx < tokens.length && tokens[lastIdx].range[1] <= tEnd) {
        lastIdx++;
      }
      tokens.splice(firstIdx, lastIdx - firstIdx, ...ti.ast.tokens);
    }
  }

  result.visitorKeys = { ...result.visitorKeys, ...glimmerVisitorKeys };
  result.templateInfos = templateInfos;
  result.templateErrors = templateErrors;
  return result;
}

export const parse = toTree;

// ── Placeholder JS ────────────────────────────────────────────────────

/**
 * Replaces <template>...</template> regions with placeholder expressions
 * of the same character length that are valid JS/TS.
 *
 * Expression templates become:  void `    content          ` (void + backtick)
 * Class member templates become: static{`  content         `} (static block)
 *
 * The spaces fill the rest of the `<template>` and `</template>` tags,
 * so every line keeps the columns that it has in the source.
 *
 * The `void` prefix matters at a statement start: a bare backtick literal
 * after an unterminated expression statement continues it as a tagged
 * template (`const y = x\n`...`` reads as `x`...``), whereas `void` cannot
 * continue an expression, so automatic semicolon insertion applies exactly
 * as it does for the real `<template>`. `void` is a keyword, so the
 * placeholder also adds no identifier reference for scope analysis to see.
 *
 * This format is compatible with all JS/TS parsers including
 * oxc-parser, @typescript-eslint/parser, and @babel/eslint-parser.
 */
function toPlaceholderJS(source, parseResults) {
  // Build result in forward order using parts array (avoids intermediate string allocations)
  const parts = [];
  let cursor = 0;

  for (const pr of parseResults) {
    const start = pr.range.startUtf16Codepoint;
    const end = pr.range.endUtf16Codepoint;
    const contentStart = pr.contentRange.startUtf16Codepoint;
    const contentEnd = pr.contentRange.endUtf16Codepoint;

    parts.push(source.slice(cursor, start));

    // Blank out backticks and dollar signs instead of backslash-escaping
    // them: escaping grows the content, and once the growth exceeds the
    // padding slack the placeholder no longer lines up with the original
    // region — matchPlaceholder then rejects it and the raw placeholder
    // leaks into the AST (ember-tooling/ember-eslint-parser#230). The
    // content is discarded when the Glimmer AST is spliced in, so only
    // its length and line structure matter.
    const content = source.slice(contentStart, contentEnd).replace(/[`$]/g, " ");

    const [prefix, suffix] = pr.type === "class-member" ? ["static{`", "`}"] : ["void `", "`"];

    /**
     * The prefix and suffix are shorter than the tags they replace.
     * Blank the rest of each tag in place, so the content keeps its
     * columns, and so does the code after the closing tag on its line.
     */
    parts.push(
      prefix,
      blankOut(source.slice(start + prefix.length, contentStart)),
      content,
      blankOut(source.slice(contentEnd, end - suffix.length)),
      suffix,
    );

    cursor = end;
  }

  parts.push(source.slice(cursor));
  return parts.join("");
}

/**
 * Line breaks stay, so the parser counts the same lines.
 */
function blankOut(text) {
  return text.replace(/[^\r\n]/g, " ");
}
