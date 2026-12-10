import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { toTree } from "../src/index.js";
import { findNode } from "./helpers.js";

const require = createRequire(import.meta.url);

// @typescript-eslint/parser's parseForESLint returns:
//   { ast, scopeManager, services, visitorKeys }
// scopeManager and services hold WeakMap-keyed data keyed on the AST nodes
// it produced. If toTree replaces those node objects during template splicing,
// the WeakMaps are orphaned and consumers can't look data up.
function tsParseForESLint(js) {
  const { parseForESLint } = require("@typescript-eslint/parser");
  return parseForESLint(js, {
    range: true,
    loc: true,
    ecmaVersion: 2022,
    sourceType: "module",
    // Type-info services require a project; these tests only need the
    // scope manager + esTreeNodeToTSNodeMap, which are always populated.
  });
}

describe("toTree — custom parser (typescript-eslint) — node identity", () => {
  it("preserves outer-AST node identity after a standalone template splice", () => {
    const source = `const Bar = () => <template></template>;`;
    // Snapshot ancestor references before toTree gets a chance to splice,
    // and verify the placeholder is still a `void` expression at that point.
    let origProgram, origDecl, origDtor, origArrow, origPlaceholder;
    const result = toTree(source, {
      parser: (js) => {
        const parsed = tsParseForESLint(js);
        origProgram = parsed.ast;
        origDecl = origProgram.body[0]; // VariableDeclaration
        origDtor = origDecl.declarations[0]; // VariableDeclarator
        origArrow = origDtor.init; // ArrowFunctionExpression
        origPlaceholder = origArrow.body; // UnaryExpression (placeholder)
        expect(origPlaceholder.type).toBe("UnaryExpression");
        return parsed;
      },
    });

    // After toTree, every ancestor JS object reference must still point at
    // the SAME object the parser produced — otherwise the parser's scope
    // manager / services WeakMaps are orphaned.
    expect(result.ast).toBe(origProgram);
    expect(result.ast.body[0]).toBe(origDecl);
    expect(result.ast.body[0].declarations[0]).toBe(origDtor);
    expect(result.ast.body[0].declarations[0].init).toBe(origArrow);
    // The arrow's body slot now holds a GlimmerTemplate (placeholder was
    // replaced in place, not by cloning the arrow).
    expect(origArrow.body).not.toBe(origPlaceholder);
    expect(origArrow.body.type).toBe("GlimmerTemplate");
  });

  it("preserves outer-AST node identity in class-backed components", () => {
    const source = `export default class MyComponent extends Component {
  <template>hi</template>
}`;
    let captured;
    const result = toTree(source, {
      parser: (js) => {
        captured = tsParseForESLint(js);
        return captured;
      },
    });

    const origProgram = captured.ast;
    const origExport = origProgram.body[0]; // ExportDefaultDeclaration
    const origClass = origExport.declaration; // ClassDeclaration
    const origBody = origClass.body; // ClassBody

    expect(result.ast).toBe(origProgram);
    expect(result.ast.body[0]).toBe(origExport);
    expect(result.ast.body[0].declaration).toBe(origClass);
    expect(result.ast.body[0].declaration.body).toBe(origBody);
    // The StaticBlock placeholder has been replaced in place with GlimmerTemplate.
    expect(origBody.body[0].type).toBe("GlimmerTemplate");
  });
});

describe("toTree — custom parser (typescript-eslint) — scope manager", () => {
  it("scope.block references still resolve via scopeManager.acquire()", () => {
    const source = `const Bar = () => <template></template>;`;
    const result = toTree(source, { parser: tsParseForESLint });

    const { scopeManager } = result;
    expect(scopeManager).toBeDefined();

    // ESLint's context.getScope() ultimately calls scopeManager.acquire(node).
    // If zimmerframe cloned a function/arrow node, the original scope.block
    // is still the old node, and acquire(scope.block) may return null or the
    // wrong scope. Every scope should round-trip.
    for (const scope of scopeManager.scopes) {
      if (!scope.block) continue;
      const looked = scopeManager.acquire(scope.block);
      expect(looked).toBeTruthy();
    }
  });

  it("scope.block for the arrow function is the same object in the new AST", () => {
    const source = `const Bar = () => <template></template>;`;
    const result = toTree(source, { parser: tsParseForESLint });

    const arrow = result.ast.body[0].declarations[0].init;
    expect(arrow.type).toBe("ArrowFunctionExpression");

    const arrowScope = result.scopeManager.scopes.find(
      (s) => s.block && s.block.type === "ArrowFunctionExpression",
    );
    expect(arrowScope).toBeDefined();
    expect(arrowScope.block).toBe(arrow);
  });
});

describe("toTree — custom parser (typescript-eslint) — templateInfos.placeholder", () => {
  it("exposes the original placeholder node for each spliced template", () => {
    const source = `const Bar = () => <template>hi</template>;`;
    let capturedPlaceholder;
    const result = toTree(source, {
      parser: (js) => {
        const parsed = tsParseForESLint(js);
        // Capture the ArrowFunctionExpression body's placeholder (UnaryExpression)
        capturedPlaceholder = parsed.ast.body[0].declarations[0].init.body;
        expect(capturedPlaceholder.type).toBe("UnaryExpression");
        return parsed;
      },
    });

    expect(result.templateInfos).toHaveLength(1);
    expect(result.templateInfos[0].placeholder).toBe(capturedPlaceholder);
    expect(result.templateInfos[0].ast.type).toBe("GlimmerTemplate");
  });

  it("lets consumers forward esTreeNodeToTSNodeMap onto GlimmerTemplate in one step", () => {
    const source = `const Bar = () => <template>hi</template>;`;
    const result = toTree(source, { parser: tsParseForESLint });

    const esMap = result.services.esTreeNodeToTSNodeMap;
    // Before forwarding: GlimmerTemplate has no TS mapping.
    expect(esMap.get(result.templateInfos[0].ast)).toBeUndefined();
    // Forward: one line using templateInfos.placeholder.
    for (const ti of result.templateInfos) {
      const ts = esMap.get(ti.placeholder);
      if (ts) esMap.set(ti.ast, ts);
    }
    // After: the GlimmerTemplate resolves to the placeholder's TS node.
    const glimmerTS = esMap.get(result.templateInfos[0].ast);
    expect(glimmerTS).toBeDefined();
    // The placeholder was a `void `...`` expression; its TS node stands in
    // for the template for typed rules.
    expect(glimmerTS).toBe(esMap.get(result.templateInfos[0].placeholder));
  });
});

describe("toTree — custom parser (typescript-eslint) — services (esTreeNodeToTSNodeMap)", () => {
  it("every outer-AST node resolvable before the walk is still resolvable after", () => {
    const source = `const Bar = () => <template></template>;
export default Bar;`;
    let captured;
    const result = toTree(source, {
      parser: (js) => {
        captured = tsParseForESLint(js);
        return captured;
      },
    });

    const esMap = result.services?.esTreeNodeToTSNodeMap;
    expect(esMap).toBeDefined();

    // Walk the outer AST and assert every ESTree-shaped node is still
    // looked up successfully. Glimmer nodes are skipped — they're new
    // objects without a corresponding TS node.
    const seen = new WeakSet();
    (function check(node) {
      if (!node || typeof node !== "object" || seen.has(node)) return;
      if (Array.isArray(node)) {
        node.forEach(check);
        return;
      }
      if (typeof node.type !== "string") return;
      seen.add(node);
      if (!node.type.startsWith("Glimmer")) {
        // Skip root-level Program and anything that wasn't mapped originally.
        if (captured.services.esTreeNodeToTSNodeMap.has(node)) {
          expect(esMap.get(node)).toBeDefined();
        }
      }
      for (const key of Object.keys(node)) {
        if (key === "parent" || key === "tokens" || key === "comments") continue;
        check(node[key]);
      }
    })(result.ast);
  });
});

describe("toTree — custom parser (typescript-eslint) — locations after a multi-line template", () => {
  it("gives JS after an expression template on its closing line the source column", () => {
    const source = `const a = <template>\nhi\n</template>, b = 1;`;
    const result = toTree(source, { parser: tsParseForESLint, tokens: true });

    const b = result.ast.body[0].declarations[1].id;
    expect(source.slice(...b.range)).toBe("b");
    expect(b.loc.start).toEqual({ line: 3, column: 13 });

    const bToken = result.ast.tokens.find((t) => t.range[0] === b.range[0]);
    expect(bToken.loc.start).toEqual({ line: 3, column: 13 });
  });

  it("gives JS after a class-member template on its closing line the source column", () => {
    const source = `class A {\n<template>\nhi\n</template> x = 1;\n}`;
    const result = toTree(source, { parser: tsParseForESLint, tokens: true });

    const x = result.ast.body[0].body.body[1].key;
    expect(source.slice(...x.range)).toBe("x");
    expect(x.loc.start).toEqual({ line: 4, column: 12 });

    const xToken = result.ast.tokens.find((t) => t.range[0] === x.range[0]);
    expect(xToken.loc.start).toEqual({ line: 4, column: 12 });
  });
});

describe("toTree — custom parser (typescript-eslint) — visitor paths still work", () => {
  it("visitor path chain reaches TS parent nodes", () => {
    const source = `const Bar = () => <template>{{name}}</template>;`;
    let templatePath = null;
    toTree(source, {
      parser: tsParseForESLint,
      visitors: {
        GlimmerTemplate(node, path) {
          templatePath = path;
        },
      },
    });

    const chain = [];
    let p = templatePath;
    while (p) {
      chain.push(p.node.type);
      p = p.parentPath;
    }

    expect(chain).toMatchInlineSnapshot(`
      [
        "GlimmerTemplate",
        "ArrowFunctionExpression",
        "VariableDeclarator",
        "VariableDeclaration",
        "Program",
      ]
    `);
  });

  it("visitor path chain for class-backed components", () => {
    const source = `export default class Foo extends Component {
  <template>hi</template>
}`;
    let templatePath = null;
    toTree(source, {
      parser: tsParseForESLint,
      visitors: {
        GlimmerTemplate(node, path) {
          templatePath = path;
        },
      },
    });

    const chain = [];
    let p = templatePath;
    while (p) {
      chain.push(p.node.type);
      p = p.parentPath;
    }

    expect(chain).toMatchInlineSnapshot(`
      [
        "GlimmerTemplate",
        "ClassBody",
        "ClassDeclaration",
        "ExportDefaultDeclaration",
        "Program",
      ]
    `);
  });
});

describe("toTree — custom parser (typescript-eslint) — Glimmer nodes are produced", () => {
  it("produces a GlimmerTemplate inside the arrow body", () => {
    const source = `const Bar = () => <template>{{name}}</template>;`;
    const result = toTree(source, { parser: tsParseForESLint });
    const tpl = findNode(result.ast, "GlimmerTemplate");
    expect(tpl).toBeTruthy();
    const path = findNode(result.ast, "GlimmerPathExpression");
    expect(path).toBeTruthy();
  });

  it("produces a GlimmerTemplate for class-member template", () => {
    const source = `export default class Foo extends Component {
  <template>hi</template>
}`;
    const result = toTree(source, { parser: tsParseForESLint });
    const tpl = findNode(result.ast, "GlimmerTemplate");
    expect(tpl).toBeTruthy();
    expect(tpl.body?.[0]?.type).toBe("GlimmerTextNode");
  });

  it("splices in each template's tokens, with lines that end at every line break", () => {
    for (const lineBreak of ["\n", "\r\n", "\r", "\u{2028}", "\u{2029}"]) {
      const source = [
        "const Bar = <template>",
        '  <input disabled class="a">',
        "  {{! b }}",
        "</template>;",
        "export default Bar;",
      ].join(lineBreak);
      const result = toTree(source, { parser: tsParseForESLint, tokens: true });
      const tpl = findNode(result.ast, "GlimmerTemplate");
      expect(tpl.loc).toEqual({ start: { line: 1, column: 12 }, end: { line: 4, column: 11 } });
      const { tokens } = result.ast;
      expect(tokens.slice(3, 3 + tpl.tokens.length)).toEqual(tpl.tokens);
      // The empty value of `disabled` is not a token.
      expect(tokens.filter((token) => token.range[0] === token.range[1])).toEqual([]);
      const comment = tokens.find((token) => token.type === "Block");
      expect(comment.loc.start).toEqual({ line: 3, column: 2 });
      expect(tokens.at(-1).loc.start.line).toBe(5);
      expect(result.templateErrors).toEqual([]);
    }
  });
});
