import {actionEvent}                                         from '../../../shared/events';
import {dispatchAction}                                      from '../../../shared/interaction';
import type {BroContext}                                     from '../../../types/context';
import type {BroConfiguredElement, BroEventDetail, BroToast} from '../../../types/table-bro';
import type {BroView}                                        from '../../../types/view';

/** The time that a toast without an action shows, in ms: the snackbar of Material stays from 4 to 10 seconds. */
const toastDuration: number = 5000;

/**
 * A toast of the application in the line of the paginator, as the snackbar of Material: a text and one action, as Undo.
 * A toast with an action stays until the user acts, as Material asks; one without it goes by itself.
 */
export class BroToastView implements BroView {
  el!: HTMLElement;

  /** The end of a toast without an action. */
  private timer?: ReturnType<typeof setTimeout>;
  /** The life of the toast: its end takes its listener off the signal of the table. */
  private readonly lifetime = new AbortController();

  /**
   * @param ctx - the context of the table
   * @param toast - the text and the action of the application
   * @param close - hides the toast
   */
  constructor(protected readonly ctx: BroContext,
              private readonly toast: BroToast,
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

    if (this.toast.action) {
      body.append(...this.renderButtons(this.toast.action));
    } else {
      this.timer = setTimeout(this.close, this.toast.duration ?? toastDuration);
      signal.addEventListener('abort', () => clearTimeout(this.timer), {once: true, signal: this.lifetime.signal});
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
   * The button of the skin with the title of the action, and the close button for a toast that covers the
   * controls of the paginator in a narrow table, and stays until the user acts.
   */
  private renderButtons({buttonTitle, eventType}: NonNullable<BroToast['action']>): HTMLElement[] {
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
      if ((<CustomEvent<BroEventDetail>>event).detail.action !== eventType) {
        event.stopPropagation();
      }
    });

    button.addEventListener('click', () => {
      this.close();
      dispatchAction(host, eventType);
    });

    return [button, closeButton];
  }
}
