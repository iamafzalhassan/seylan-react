import type { MessageKey } from "@/i18n/message";

export const PASSWORD_RULES: readonly PasswordRule[] = [{ passes: (password) => password.length > 7, text: "At least 8 characters" }, { passes: (password) => /[a-z]/.test(password) && /[A-Z]/.test(password), text: "A capital and a small letter" }, { passes: (password) => /\d/.test(password), text: "A number" }];

interface PasswordRule {
  readonly passes: (password: string) => boolean;
  readonly text: MessageKey;
}

export const isStrongPassword = (password: string): boolean => PASSWORD_RULES.every(({ passes }) => passes(password));
