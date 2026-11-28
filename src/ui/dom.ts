/** querySelector returns `T | null`; fail fast instead of using `!` everywhere. */
export function getElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Élément introuvable : ${selector}`);
  return element;
}

/** Small typed factory so DOM creation stays readable and safe. */
export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className !== undefined) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Send a message to assistive technology without moving focus. */
export function announce(message: string): void {
  const announcer = getElement<HTMLDivElement>('#announcer');
  announcer.textContent = '';
  window.setTimeout(() => {
    announcer.textContent = message;
  }, 20);
}
