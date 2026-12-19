import { UNSTABLE_ToastQueue as ToastQueue } from "react-aria-components";

/** @prop title - text of the toast, from the dictionary */
export type ToastMessage = { title: string };

// Long enough to read, the toast also stays while hovered or focused.
const TOAST_TIMEOUT_MS = 5000;

export const toastQueue = new ToastQueue<ToastMessage>();

/**
 * Show a toast in the toast region of the page.
 * @param message - what the toast says
 */
export function showToast(message: ToastMessage) {
  toastQueue.add(message, { timeout: TOAST_TIMEOUT_MS });
}
