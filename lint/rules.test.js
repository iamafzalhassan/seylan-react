import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import { describe, it } from "vitest";

import { noComments } from "./noComments.js";
import { oneLine } from "./oneLine.js";

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({ languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } } });

const broken = (code, messageId = "broken") => ({ code, errors: [{ messageId }] });

const oneLineValid = ["a();\nb();", "useEffect(() => {\n  a();\n}, [b]);", "try {\n  a();\n} catch {\n  b();\n}", "switch (a) {\n  case 1:\n    b();\n    break;\n  default:\n    c();\n}", "interface A {\n  a: string;\n\n  b: number;\n}", "const a = <div>\n  <p>Hi</p>\n  {b && <i />}\n</div>;", "const a = <p>Hi <b>x</b> and <i>y</i></p>;", "const a = <A>\n  <B>\n    <C />\n    <D />\n  </B>\n</A>;", "const a = <p>{t(\"Not sure?\")} <TextLink to=\"/a\">{t(\"Freeze it\")}</TextLink></p>;", "const a = <p>\n  <Money />\n  {t(\". Over by\")}\n</p>;"];

const oneLineInvalid = [broken("f(\n  a);"), broken("const a = {\n  b: 1 };"), broken("a\n  .b();"), broken("const a = b\n  ? c : d;"), broken("const a = `x\ny`;"), broken("const a = <A\n  b />;"), broken("if (a) {\n  b();\n}\nelse {\n  c();\n}"), broken("type A = 'a'\n  | 'b';"), broken("const a = <div>\n  <A />\n</div>;"), broken("const a = <div><A /><B /></div>;", "closed"), broken("const a = <p>\n  {t(\"left of\")}\n  <Money />\n</p>;", "space"), broken("const a = <p>\n  <TextLink />\n  {t(\"instead\")}\n</p>;", "space"), broken("const a = <p>\n  <Money />\n  <span>{b}</span>\n</p>;", "space")];

tester.run("one-line", oneLine, { invalid: oneLineInvalid, valid: oneLineValid });

tester.run("no-comments", noComments, { invalid: [broken("// why\na();", "found"), broken("a(); /* why */", "found")], valid: ["const link = \"https://example.com\";"] });
