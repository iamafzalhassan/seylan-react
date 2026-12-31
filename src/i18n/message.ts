import type sinhala from "./si.json";

export type Language = "en" | "si" | "ta";

export type MessageKey = keyof typeof sinhala;

type MessageValue = number | string;

export type Text = Message | MessageKey;

export type Message = readonly [key: MessageKey, ...values: MessageValue[]];
