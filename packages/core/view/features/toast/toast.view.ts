import {actionEvent}                               from '../../../shared/events';
import {dispatchAction}                            from '../../../shared/interaction';
import type {BroContext}                           from '../../../types/context';
import type {BroConfiguredElement, BroEventDetail} from '../../../types/table-bro';
import type {BroView}                              from '../../../types/view';

/** A toast of the application, or one of Inline Editing. */
export interface BroShownToast {
  /** The text of the toast. */
  text: string;
  /** The button of the toast: it sends its event to the application, or runs its function. */
  action?: {buttonTitle: string; eventType?: string; onClick?: () => void};
  /** The time that the toast shows, in ms; without it the toast stays until the user acts. */
  duration?: number;
}

/**
 * A toast in the line of the paginator, as the snackbar of Material: a text and one action, as Undo.
 * Its time waits while the pointer or the focus is in it.
 */
export class BroToastView implements BroView {
  el!: HTMLElement;

  /** The end of a toast with a duration. */
  private timer?: ReturnType<typeof setTimeout>;
  /** The life of the toast: its end takes its listener off the signal of the table. */
  private readonly lifetime = new AbortController();

  /**
   * @param ctx - the context of the table
   * @param toast - the text, the action and the time
   * @param close - hides the toast
   */
  constructor(protected readonly ctx: BroContext,
              private readonly toast: BroShownToast,
              private readonly close: () => void) {
  }

  render(): HTMLElement {
    const {dom, signal} = this.ctx;
    const text = dom.createElement('span');
    const body = dom.createElement('div');

    text.className = 'bro-toast-text';
    text.textContent = this.toast.text;

    body.className = 'bro-toast';
    body.append(text);

    // The container measures the room next to the controls of the paginator (@container of its CSS)
    this.el = dom.createElement('div');
    this.el.className = 'bro-toast-container';
    this.el.append(body);

    // A toast that goes by itself without an action needs no button
    if (this.toast.action || this.toast.duration === undefined) {
      body.append(...this.renderButtons(this.toast.action));
    }

    if (this.toast.duration !== undefined) {
      const {duration} = this.toast;
      const start = () => {
        clearTimeout(this.timer);
        this.timer = setTimeout(this.close, duration);
      };

      const stop = () => clearTimeout(this.timer);

      ['pointerenter', 'focusin'].forEach(event => body.addEventListener(event, stop, {signal: this.lifetime.signal}));
      ['pointerleave', 'focusout'].forEach(event => body.addEventListener(event, start, {signal: this.lifetime.signal}));
      signal.addEventListener('abort', stop, {once: true, signal: this.lifetime.signal});
      start();
    }

    return this.el;
  }

  /** The text of the toast, which the live region of the table says. */
  get text(): string {
    return this.toast.text;
  }

  /**
   * Removes the toast at the end of the animation that the skin gives it, at once without one. A toast that leaves
   * takes no clicks and no focus.
   * @returns whether the focus was in it
   */
  unrender(): boolean {
    const focused = this.el.contains(this.el.ownerDocument.activeElement);

    clearTimeout(this.timer);
    this.lifetime.abort();

    const {el} = this;

    el.inert = true;
    el.classList.add('bro-toast-leaving');

    const animations = Array.from(el.children).flatMap(child => child.getAnimations());

    if (animations.length) {
      // An animation is canceled when the table leaves the page
      void Promise.allSettled(animations.map(({finished}) => finished)).then(() => el.remove());
    } else {
      el.remove();
    }

    return focused;
  }

  /**
   * The button of the skin with the title of the action, if the toast has one, and the close button for a toast that
   * covers the controls of the paginator in a narrow table, and stays until the user acts.
   */
  private renderButtons({buttonTitle = '', eventType, onClick}: Partial<NonNullable<BroShownToast['action']>> = {}): HTMLElement[] {
    const {config, dom, host} = this.ctx;
    const [button, closeButton] = [0, 1].map(() => dom.createElement<BroConfiguredElement>(config.components.button.selector));

    button.config = closeButton.config = config;
    button.setAttribute('button-title', buttonTitle);
    closeButton.setAttribute('label', config.texts.close);
    config.components.toast?.beforeRender?.(button, closeButton);
    closeButton.classList.add('bro-toast-close');
    closeButton.addEventListener('click', () => this.close());
    // The action of a vanilla button without an event type is nothing to the application
    closeButton.addEventListener(actionEvent, (event: Event) => event.stopPropagation());

    // A button of a vanilla skin sends an action of its own, which the table sends below for every skin
    button.addEventListener(actionEvent, (event: Event) => {
      if ((<CustomEvent<BroEventDetail>>event).detail.action !== eventType || !eventType) {
        event.stopPropagation();
      }
    });

    button.addEventListener('click', () => {
      this.close();
      onClick?.();

      if (eventType) {
        dispatchAction(host, eventType);
      }
    });

    return this.toast.action ? [button, closeButton] : [closeButton];
  }
}
