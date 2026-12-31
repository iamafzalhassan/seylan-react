export const classNames = (...names: readonly (false | string | undefined)[]): string => names.filter(Boolean).join(" ");
