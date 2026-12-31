import { type ReactNode, Suspense, useLayoutEffect } from "react";

import addonA11y from "@storybook/addon-a11y";
import { definePreview } from "@storybook/react-vite";

import { LanguageProvider } from "@/i18n/LanguageProvider";
import type { Language } from "@/i18n/message";

import "@/styles/fonts.css";
import "@/styles/tokens.css";
import "@/styles/base.css";

const LANGUAGES = [{ title: "English", value: "en" }, { title: "සිංහල", value: "si" }, { title: "தமிழ்", value: "ta" }];

const THEMES = [{ title: "Light", value: "light" }, { title: "Dark", value: "dark" }];

interface FrameProps {
  readonly theme: string;

  readonly language: Language;

  readonly children: ReactNode;
}

function Frame({ theme, language, children }: FrameProps) {
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return <Suspense><LanguageProvider key={language} initial={language}>{children}</LanguageProvider></Suspense>;
}

export default definePreview({ addons: [addonA11y()], decorators: [(Story, { globals }) => <Frame language={globals.language as Language} theme={String(globals.theme)}><Story /></Frame>], globalTypes: { language: { toolbar: { icon: "globe", items: LANGUAGES } }, theme: { toolbar: { icon: "contrast", items: THEMES } } }, initialGlobals: { language: "en", theme: "light" }, parameters: { a11y: { test: "error" }, layout: "padded" } });
