import type { HtmlTagDescriptor, Plugin, Rolldown } from "vite";

const SHELL = /\/src\/app\/AppShell\.tsx$/;

export const preloadShell = (): Plugin => ({ name: "preload-shell", apply: "build", transformIndexHtml: { handler: (html, { bundle = {} }) => filesOf(bundle).filter((file) => !html.includes(file)).map(toTag), order: "post" } });

function filesOf(bundle: Rolldown.OutputBundle): readonly string[] {
  const shell = Object.values(bundle).find((file) => file.type === "chunk" && SHELL.test(file.facadeModuleId ?? ""));
  if (!shell) throw new Error("The build has no page shell to load early");
  const scripts = collect(bundle, shell.fileName);
  const sheets = scripts.flatMap((name) => [...chunkOf(bundle, name)?.viteMetadata?.importedCss ?? []]);
  return [...new Set([...scripts, ...sheets])];
}

function collect(bundle: Rolldown.OutputBundle, name: string, seen: readonly string[] = []): readonly string[] {
  if (seen.includes(name)) return seen;
  return (chunkOf(bundle, name)?.imports ?? []).reduce<readonly string[]>((found, next) => collect(bundle, next, found), [...seen, name]);
}

function chunkOf(bundle: Rolldown.OutputBundle, name: string): Rolldown.OutputChunk | null {
  const file = bundle[name];
  return file?.type === "chunk" ? file : null;
}

const toTag = (file: string): HtmlTagDescriptor => ({ attrs: file.endsWith(".css") ? { as: "style", crossorigin: true, href: `/${file}`, rel: "preload" } : { crossorigin: true, href: `/${file}`, rel: "modulepreload" }, injectTo: "head", tag: "link" });
