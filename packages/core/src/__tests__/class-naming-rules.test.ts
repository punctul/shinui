import { describe, expect, it } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

function getAllFilesByExt(dir: string, ext: string, fileList: string[] = []): string[] {
  const files = readdirSync(dir);
  for (const file of files) {
    const fullPath = join(dir, file);
    if (statSync(fullPath).isDirectory()) {
      if (file !== "dist" && file !== "node_modules") {
        getAllFilesByExt(fullPath, ext, fileList);
      }
    } else if (file.endsWith(ext)) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

describe("CSS Class Naming & Architecture Rules Enforcement", () => {
  const coreSrcDir = resolve(
    __dirname.includes(join("packages", "core", "dist"))
      ? resolve(__dirname, "..", "..", "src")
      : resolve(__dirname, ".."),
  );
  const cssFiles = getAllFilesByExt(coreSrcDir, ".css");
  const tsxFiles = getAllFilesByExt(coreSrcDir, ".tsx");

  it("should find CSS files in packages/core/src", () => {
    expect(cssFiles.length).toBeGreaterThan(30);
  });

  it("RULE: Zero usage of !important in library stylesheets", () => {
    const violations: { file: string; line: number; text: string }[] = [];

    for (const file of cssFiles) {
      const content = readFileSync(file, "utf8");
      const lines = content.split("\n");
      lines.forEach((line, index) => {
        if (line.includes("!important")) {
          violations.push({
            file: file.replace(coreSrcDir, ""),
            line: index + 1,
            text: line.trim(),
          });
        }
      });
    }

    expect(violations).toEqual([]);
  });

  it("RULE: Full Semantic Words - Banned abbreviations (.shin-btn, .shin-datepicker, .shin-radiogroup, .shin-*-desc)", () => {
    const bannedPatterns = [
      { regex: /\.shin-btn\b/g, name: ".shin-btn (use .shin-button)" },
      { regex: /\.shin-btn-/g, name: ".shin-btn-* (use .shin-button-*)" },
      {
        regex: /\.shin-datepicker\b/g,
        name: ".shin-datepicker (use .shin-date-picker)",
      },
      {
        regex: /\.shin-datepicker-/g,
        name: ".shin-datepicker-* (use .shin-date-picker-*)",
      },
      {
        regex: /\.shin-radiogroup\b/g,
        name: ".shin-radiogroup (use .shin-radio-group)",
      },
      {
        regex: /\.shin-radiogroup-/g,
        name: ".shin-radiogroup-* (use .shin-radio-group-*)",
      },
      {
        regex: /\.shin-[a-z0-9_-]+-desc\b/g,
        name: "*-desc (use *-description)",
      },
      {
        regex: /\.shin-density-comfortable\b/g,
        name: "shin-density-comfortable (banned density scale)",
      },
      {
        regex: /\.shin-[a-z0-9_-]+-root\b/g,
        name: "*-root (component name is root, do not use -root)",
      },
      {
        regex: /\.shin-select-custom-/g,
        name: ".shin-select-custom-* (use .shin-select-*)",
      },
    ];

    const violations: {
      file: string;
      line: number;
      rule: string;
      match: string;
    }[] = [];

    for (const file of cssFiles) {
      const content = readFileSync(file, "utf8");
      const lines = content.split("\n");
      lines.forEach((line, index) => {
        for (const pattern of bannedPatterns) {
          const match = line.match(pattern.regex);
          if (match) {
            violations.push({
              file: file.replace(coreSrcDir, ""),
              line: index + 1,
              rule: pattern.name,
              match: match.join(", "),
            });
          }
        }
      });
    }

    expect(violations).toEqual([]);
  });

  it("RULE: State & Attributes - Banned dynamic state classes (use attributes instead)", () => {
    const bannedStateClass =
      /^shin-[a-z0-9-]*-(selected|active|expanded|disabled|open|closed|checked|current|hover|focus|visible|hidden|has-dot|counter|truncate|pretty|balance|gradient|online|offline|busy|away|tight)(-[a-z0-9-]+)?$/;

    const violations: { file: string; line: number; match: string }[] = [];

    const flag = (file: string, line: number, name: string) => {
      if (bannedStateClass.test(name)) {
        violations.push({
          file: file.replace(coreSrcDir, ""),
          line,
          match: name,
        });
      }
    };

    for (const file of cssFiles) {
      const content = readFileSync(file, "utf8");
      const lines = content.split("\n");
      lines.forEach((line, index) => {
        const classTokens = line.match(/\.([a-zA-Z_][a-zA-Z0-9_-]*)/g) ?? [];
        for (const token of classTokens) {
          flag(file, index + 1, token.slice(1));
        }
      });
    }

    for (const file of tsxFiles) {
      const content = readFileSync(file, "utf8");
      const lines = content.split("\n");
      lines.forEach((line, index) => {
        const stringLiterals = line.match(/["'`]([^"'`]*)["'`]/g) ?? [];
        for (const literal of stringLiterals) {
          for (const name of literal.slice(1, -1).split(/\s+/)) {
            flag(file, index + 1, name);
          }
        }
      });
    }

    expect(violations).toEqual([]);
  });

  it("RULE: Keyframes use the shin- namespace with semantic naming (shin-[component-]action[-direction])", () => {
    const keyframesPattern = /@keyframes\s+([a-zA-Z_-][a-zA-Z0-9_-]*)/g;
    const violations: { file: string; line: number; match: string }[] = [];

    for (const file of cssFiles) {
      const content = readFileSync(file, "utf8");
      const lines = content.split("\n");
      lines.forEach((line, index) => {
        for (const match of line.matchAll(keyframesPattern)) {
          const name = match[1] ?? "";
          if (!name.startsWith("shin-")) {
            violations.push({
              file: file.replace(coreSrcDir, ""),
              line: index + 1,
              match: name,
            });
          }
        }
      });
    }

    expect(violations).toEqual([]);
  });

  it("RULE: All class selectors must use the .shin- namespace prefix", () => {
    const violations: { file: string; line: number; selector: string }[] = [];

    for (const file of cssFiles) {
      // Exclude base.css and animations.css which may define element tags or keyframes
      if (file.endsWith("base.css") || file.endsWith("animations.css")) continue;

      const content = readFileSync(file, "utf8");
      const lines = content.split("\n");

      // Match lines outside or before property values (e.g. selectors before '{')
      let inRuleBody = false;
      lines.forEach((line, index) => {
        const clean = line.replace(/\/\*.*?\*\//g, "").trim();
        if (!clean || clean.startsWith("@")) return;

        // Simple state machine for CSS blocks
        if (clean.includes("{")) {
          const selectorPart = clean.split("{")[0] ?? "";
          const classMatches = selectorPart.match(/\.([a-zA-Z_][a-zA-Z0-9_-]*)/g);
          if (classMatches) {
            for (const cls of classMatches) {
              if (!cls.startsWith(".shin-") && !cls.startsWith(".dark")) {
                violations.push({
                  file: file.replace(coreSrcDir, ""),
                  line: index + 1,
                  selector: cls,
                });
              }
            }
          }
          inRuleBody = !clean.includes("}");
        } else if (clean.includes("}")) {
          inRuleBody = false;
        } else if (!inRuleBody) {
          // Selector line before '{'
          const classMatches = clean.match(/\.([a-zA-Z_][a-zA-Z0-9_-]*)/g);
          if (classMatches) {
            for (const cls of classMatches) {
              if (!cls.startsWith(".shin-") && !cls.startsWith(".dark")) {
                violations.push({
                  file: file.replace(coreSrcDir, ""),
                  line: index + 1,
                  selector: cls,
                });
              }
            }
          }
        }
      });
    }

    expect(violations).toEqual([]);
  });
});
