import { describe, expect, it } from "vitest";
import { Linter } from "eslint";
import emberEstreeParser from "./parser.js";

/**
 * These tests invoke ESLint's Linter API with our custom parser
 * to prove the parser works end-to-end — not just as a function call,
 * but as a real ESLint parser plugin that ESLint can traverse and lint.
 */

function createLinter() {
  return new Linter({ configType: "flat" });
}

// ESLint passes the parser the path of the file it is linting.
const FILENAME = "component.gjs";

function lint(source, rules = {}) {
  const linter = createLinter();
  return linter.verify(
    source,
    {
      files: ["**/*.gjs"],
      languageOptions: {
        parser: emberEstreeParser,
      },
      rules,
    },
    FILENAME,
  );
}

describe("ESLint parser example — invokes ESLint", () => {
  it("parses gjs without errors", () => {
    const source = `const x = <template><h1>Hello</h1></template>;`;
    const messages = lint(source);

    // No parse errors
    const parseErrors = messages.filter((m) => m.fatal);
    expect(parseErrors).toEqual([]);
  });

  it("ESLint can report lint violations on JS around templates", () => {
    const source = `
const x = <template><h1>Hello</h1></template>;
with (x) { console.log(x); }`;
    const messages = lint(source, { "no-with": "error" });

    expect(messages.length).toBeGreaterThan(0);
    expect(messages[0].ruleId).toBe("no-with");
  });

  it("no-unused-vars works on JS identifiers", () => {
    // 'y' is declared but never used
    const source = `
const y = 1;
const x = <template><h1>Hello</h1></template>;
export { x };`;
    const messages = lint(source, { "no-unused-vars": "error" });

    const unusedVars = messages.filter((m) => m.ruleId === "no-unused-vars");
    expect(unusedVars.length).toBeGreaterThan(0);
    expect(unusedVars[0].message).toContain("y");
  });

  it("ESLint reads the comments, including disable directives", () => {
    const source = `
// eslint-disable-next-line no-unused-vars
const y = 1;
/* todo: tidy */
const x = <template><h1>Hello</h1></template>;
export { x };`;
    const messages = lint(source, {
      "no-unused-vars": "error",
      "no-warning-comments": ["error", { terms: ["todo"] }],
    });

    expect(messages.filter((m) => m.ruleId === "no-unused-vars")).toEqual([]);
    const warnings = messages.filter((m) => m.ruleId === "no-warning-comments");
    expect(warnings).toHaveLength(1);
    expect(warnings[0].line).toBe(4);
  });

  it("no-undef detects undefined variables referenced within a template", () => {
    // 'undefinedVar' is not defined anywhere — used inside {{}} in template
    const source = `const x = <template>{{undefinedVar}}</template>;`;

    const messages = lint(source, { "no-undef": "error" });
    const undefErrors = messages.filter((m) => m.ruleId === "no-undef");

    expect(undefErrors.length).toBeGreaterThan(0);
    expect(undefErrors[0].message).toContain("undefinedVar");
  });

  it("ESLint traverses Glimmer nodes without crashing", () => {
    // A complex template with nested Glimmer nodes
    const source = `
const Greeting = <template>
  <div class="wrapper">
    <h1>{{@name}}</h1>
    <p>Welcome!</p>
  </div>
</template>;
export { Greeting };`;

    const messages = lint(source);
    const parseErrors = messages.filter((m) => m.fatal);
    expect(parseErrors).toEqual([]);
  });

  it("handles multiple templates in one file", () => {
    const source = `
const A = <template><h1>A</h1></template>;
const B = <template><h2>B</h2></template>;
export { A, B };`;

    const messages = lint(source);
    const parseErrors = messages.filter((m) => m.fatal);
    expect(parseErrors).toEqual([]);
  });

  it("handles gts-style class with template", () => {
    const source = `
export default class Greeting {
  <template><h1>Hello</h1></template>
}`;

    const messages = lint(source);
    const parseErrors = messages.filter((m) => m.fatal);
    expect(parseErrors).toEqual([]);
  });

  it("no-eval rule works on JS around templates", () => {
    const source = `
const x = <template><h1>Hello</h1></template>;
eval("1 + 1");
export { x };`;

    const messages = lint(source, { "no-eval": "error" });
    const evalErrors = messages.filter((m) => m.ruleId === "no-eval");
    expect(evalErrors.length).toBeGreaterThan(0);
  });

  it("ESLint can use a custom rule that visits Glimmer nodes", () => {
    const source = `const x = <template><h1>Hello</h1></template>;`;

    const linter = createLinter();
    const glimmerNodeTypes = [];

    // Define a custom rule plugin that collects Glimmer node types
    const plugin = {
      rules: {
        "collect-glimmer-nodes": {
          create(_context) {
            // Return visitors for each Glimmer node type
            return {
              GlimmerTemplate(node) {
                glimmerNodeTypes.push(node.type);
              },
              GlimmerElementNode(node) {
                glimmerNodeTypes.push(node.type);
              },
              GlimmerTextNode(node) {
                glimmerNodeTypes.push(node.type);
              },
            };
          },
        },
      },
    };

    linter.verify(
      source,
      {
        files: ["**/*.gjs"],
        plugins: { custom: plugin },
        languageOptions: {
          parser: emberEstreeParser,
        },
        rules: {
          "custom/collect-glimmer-nodes": "error",
        },
      },
      FILENAME,
    );

    expect(glimmerNodeTypes).toContain("GlimmerTemplate");
    expect(glimmerNodeTypes).toContain("GlimmerElementNode");
    expect(glimmerNodeTypes).toContain("GlimmerTextNode");
  });
});
