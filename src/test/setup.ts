import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterEach, vi } from "vitest";

vi.useFakeTimers({ now: new Date(2026, 11, 31, 10), toFake: ["Date"] });

configure({ asyncUtilTimeout: 8000 });

afterEach(cleanup);

HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
  this.open = true;
};

HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
  this.open = false;
};

HTMLElement.prototype.hidePopover = () => undefined;

HTMLElement.prototype.showPopover = () => undefined;

window.scrollTo = () => undefined;

globalThis.ResizeObserver = class { disconnect() { return undefined; } observe() { return undefined; } unobserve() { return undefined; } };

Object.defineProperty(document, "fonts", { value: new EventTarget() });
