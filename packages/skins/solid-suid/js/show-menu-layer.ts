/**
 * Gives a menu of SUID to screen readers, as the ref of its modal layer. While a menu is open, SUID hides the other
 * children of the body from them by aria-hidden, and with them the container of its own Portal, which has the menu.
 * @param layer - the modal layer of the menu, the child of the container of the Portal
 */
export function showMenuLayer(layer: HTMLElement): void {
  // SUID hides the page in an effect, after the refs of the render
  queueMicrotask(() => layer.parentElement?.removeAttribute('aria-hidden'));
}
