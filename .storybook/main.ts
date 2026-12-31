import { defineMain } from "@storybook/react-vite/node";

export default defineMain({ addons: ["@storybook/addon-a11y"], core: { disableTelemetry: true }, framework: "@storybook/react-vite", staticDirs: ["../public"], stories: ["../src/ui/*.stories.tsx"] });
