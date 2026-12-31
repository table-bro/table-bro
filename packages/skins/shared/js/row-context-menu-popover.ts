import type {BroRowContextMenuElement} from '@table-bro/core';

/** The space between the menu and the edges of the window, in px. */
const windowMargin: number = 8;

/** The items that the keyboard reaches. */
const itemSelector = '[role^="menuitem"]:not(:disabled)';

/**
 * Opens the context menu of a row of a skin whose library has no menu at a point: a popover over the window with the menu
 * in it. The popover is in the top layer, above the overflow of the table, and takes the clicks next to the menu, which
 * close it. The arrows, Home, End and the first letter of an item move the focus, and Escape and Tab close the menu.
 * @param popover - the element of the popover, in the DOM, with the attribute popover and the menu in it
 * @param menu - the menu with its items
 * @param anchor - the place of the menu in the window
 * @param closed - the popover closed by the user, not by an item
 */
export function openRowContextMenuPopover(popover: HTMLElement, menu: HTMLElement, anchor: BroRowContextMenuElement['anchor'], closed: () => void): void {
  const keys = new AbortController();

  popover.addEventListener('click', ({target}) => {
    if (target === popover) {
      popover.hidePopover();
    }
  });
  popover.addEventListener('beforetoggle', event => {
    if ((<ToggleEvent>event).newState === 'closed') {
      keys.abort();
      // The browser still gives the focus back to the element that had it
      queueMicrotask(closed);
    }
  });
  // The window gets the keys first: the script of Bootstrap takes the keys of each .dropdown-menu in the document for a menu
  // of its own, with a toggle
  window.addEventListener('keydown', event => {
    if (menu.isConnected) {
      onKeydown(event, popover, menu);
    } else {
      keys.abort();
    }
  }, {capture: true, signal: keys.signal});

  popover.showPopover();
  place(menu, anchor);
  menu.querySelector<HTMLElement>(itemSelector)?.focus({preventScroll: true});
}

/**
 * Places the menu under a point, to the right of it, or under a button, at its right edge; without room there on the other side.
 * @param menu - the menu
 * @param anchor - the point or the box of the button
 */
function place(menu: HTMLElement, {x, y, width, height}: BroRowContextMenuElement['anchor']): void {
  const {offsetWidth, offsetHeight} = menu;
  const {clientWidth, clientHeight} = document.documentElement;
  const after = width ? x : x - offsetWidth;
  const before = width ? x + width - offsetWidth : x;
  const fits = (left: number) => left >= windowMargin && left + offsetWidth <= clientWidth - windowMargin;
  const below = y + height;
  const left = (fits(before) || !fits(after)) ? before : after;
  const top = (below + offsetHeight <= clientHeight - windowMargin || y - offsetHeight < windowMargin) ? below : y - offsetHeight;

  menu.style.left = `${Math.max(windowMargin, Math.min(left, clientWidth - windowMargin - offsetWidth))}px`;
  menu.style.top = `${Math.max(windowMargin, Math.min(top, clientHeight - windowMargin - offsetHeight))}px`;
}

/**
 * The keys of a menu.
 * @param event - the event of the key
 * @param popover - the element of the popover
 * @param menu - the menu with its items
 */
function onKeydown(event: KeyboardEvent, popover: HTMLElement, menu: HTMLElement): void {
  const items = Array.from(menu.querySelectorAll<HTMLElement>(itemSelector));
  const index = items.indexOf(<HTMLElement>document.activeElement);
  const {key} = event;

  let next: HTMLElement | undefined;

  if (key === 'Tab' || key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    popover.hidePopover();

    return;
  } else if (key === 'ArrowDown') {
    next = items[(index + 1) % items.length];
  } else if (key === 'ArrowUp') {
    next = items.at(index <= 0 ? -1 : index - 1);
  } else if (key === 'Home') {
    next = items[0];
  } else if (key === 'End') {
    next = items.at(-1);
  } else if (key.length === 1 && key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    next = [...items.slice(index + 1), ...items.slice(0, index + 1)]
      .find(item => item.querySelector('.bro-row-context-menu-title')?.textContent?.toLowerCase().startsWith(key.toLowerCase()));
  } else {
    return;
  }

  event.preventDefault();
  event.stopPropagation();
  next?.focus();
}
