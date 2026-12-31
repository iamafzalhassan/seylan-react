const CONTAINERS = new Set(["BlockStatement", "ClassBody", "JSXElement", "JSXFragment", "Program", "StaticBlock", "SwitchCase", "SwitchStatement", "TSInterfaceBody", "TSModuleBlock"]);

const INLINE = new Set(["Money", "OutsideLink", "TextLink"]);

const WORDS = new Set(["say", "t", "tName"]);

const messages = { broken: "Keep this on one line.", closed: "Give each child its own line.", space: "Put a space between the words and this element, and keep them on one line.", text: "Keep an element that holds text on one line." };

export const oneLine = { create, meta: { messages, schema: [], type: "layout" } };

function create(context) {
  const { sourceCode } = context;

  const report = (problem) => context.report(problem);

  const checkElement = (node) => {
    const children = node.children.filter((child) => !isBlank(child));
    const parts = [node.openingElement ?? node.openingFragment, ...children, node.closingElement ?? node.closingFragment].filter(Boolean);
    const breaks = parts.slice(1).filter((part, i) => part.loc.start.line > parts[i].loc.end.line).length;
    if (children.slice(1).some((child, i) => isJoined(children[i], child))) report({ messageId: "space", node });
    const isOpen = children.length > 1 || children.some((child) => isElement(child) && isMultiline(child));
    if (children.some((child) => child.type === "JSXText")) return breaks && report({ messageId: "text", node });
    if (isOpen && breaks < parts.length - 1) report({ messageId: "closed", node });
    if (!isOpen && breaks) report({ messageId: "broken", node });
  };

  const checkTokens = (program) => {
    const tokens = program.tokens.filter((token) => !isBlank(token));
    tokens.filter(isMultiline).forEach((token) => report({ loc: token.loc, messageId: "broken" }));
    tokens.slice(1).forEach((token, i) => {
      if (token.loc.start.line > tokens[i].loc.end.line && !CONTAINERS.has(holderOf(tokens[i], token).type)) report({ loc: token.loc, messageId: "broken" });
    });
  };

  const holderOf = (left, right) => {
    let node = sourceCode.getNodeByRangeIndex(left.range[0]);
    while (node.range[1] < right.range[1] && node.parent) node = node.parent;
    return node;
  };

  return { JSXElement: checkElement, JSXFragment: checkElement, Program: checkTokens };
}

const isBlank = ({ type, value }) => type === "JSXText" && !value.trim() && (!value || value.includes("\n"));

const isInline = (node) => [...INLINE].some((name) => isNamed(node, name));

const isJoined = (left, right) => isWords(left) && isInline(right) || isNamed(left, "Money") && isNamed(right, "span") || isInline(left) && isWords(right) && !/^[\s.,]/.test(textOf(right));

const isNamed = (node, name) => node.type === "JSXElement" && node.openingElement.name.name === name;

const isWords = ({ expression }) => expression?.type === "CallExpression" && WORDS.has(expression.callee.name);

const textOf = ({ expression }) => String(expression.arguments[0]?.value ?? "");

const isElement = ({ type }) => type === "JSXElement" || type === "JSXFragment";

const isMultiline = ({ loc }) => loc.start.line !== loc.end.line;
