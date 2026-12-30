import {type BroButton, type BroConfiguredElement, BroDom, type BroDropdown, BroHTML, BroHTMLElement, type BroResolvedConfig, type BroSkinComponents, type BroToolbarMain, type BroView, broVisuallyHidden, events, isPrerendered} from '@table-bro/core';

import type {BroToolbarComponent} from './bro-toolbar';

const {escape} = BroHTML;

export class BroToolbarMainComponent extends BroHTMLElement implements BroView, BroConfiguredElement, BroToolbarMain {
  template(): string {
    this.css = <NonNullable<BroSkinComponents['toolbarMain']['css']>>this.config.components.toolbarMain.css;

    this.toolbarTitle = this.getAttribute('selection') ?? this.config.toolbarTitle;

    const ulClass = this.css.navbarCollapse.ul.className ? `${this.css.navbarCollapse.ul.className} ${this.contentClassName}` : this.contentClassName;

    return `
      <!--bro-toolbar-->
        <span class="bro-toolbar-title-space"></span>
        <span class="${escape(this.css.toolbarTitle.className)}">${escape(this.toolbarTitle)}</span>

        <span class="bro-toolbar-space"></span>

        <div class="${escape(this.css.navbarCollapse.className)} bro-toolbar-buttons">
          <ul class="${escape(ulClass)}">
            <!-- search-button -->
            <!-- buttons -->
          </ul>
        </div>
      <!--/bro-toolbar-->`;
  }

  static get observedAttributes(): string[] {
    return ['selection', 'title', 'select-all'];
  }

  config!: BroResolvedConfig;

  contentClassName: string = 'bro-navbar-nav';
  toolbarTitle!: string;

  // The vanilla skins give the classes of their toolbar
  private css!: NonNullable<BroSkinComponents['toolbarMain']['css']>;
  private navContentEl!: HTMLElement;
  /** A move in the DOM connects the element again; it keeps its markup and listeners. */
  private rendered: boolean = false;
  /** The button Select all of the toolbar of the selection, hidden without its title. */
  private selectAllEl: HTMLElement | null = null;
  /** The node of the title: the toolbar of the selection changes its title with the number of the selected rows. */
  private titleEl: HTMLElement | null = null;

  events() {
    this.addEventListener('click', (event: Event) => {
      event.preventDefault();
    });

    // A link in the role of a button takes Space as a button does, instead of scrolling the page; Enter clicks a link anyway.
    // A button of the skin in the toolbar, as Back of the search, takes Space itself
    this.addEventListener('keydown', (event: KeyboardEvent) => {
      const link = (<HTMLElement>event.target).closest?.('a[role="button"]');

      if (event.key === ' ' && !event.repeat && !event.defaultPrevented && link) {
        event.preventDefault();

        (<HTMLElement>link).click();
      }
    });

    this.navContentEl.querySelector('.bro-toolbar-button-search')?.addEventListener('click', () => {
      this.dispatchEvent(
        new CustomEvent(events.toolbarEvent, {
          bubbles: true,
          composed: true,
          detail: events.toolbarSearchOpenEvent
        })
      );
    });
  }

  render(): void {
    // The toolbar element
    const broToolbar = this.dom.createElement<BroToolbarComponent>(this.config.components.toolbar.selector);

    broToolbar.setAttribute('class', 'bro-toolbar');

    broToolbar.config = this.config;

    this.appendChild(broToolbar);

    // The template in the toolbar element
    const wrapper: HTMLElement = this.dom.createElement('div');

    wrapper.insertAdjacentHTML('afterbegin', this.template());

    broToolbar.appendToolbarContent(
      ...Array.from(wrapper.children)
    );

    this.titleEl = <HTMLElement>this.querySelector('.bro-toolbar-title-space')!.nextElementSibling;

    if (this.selection) {
      const {button, toolbarSelection} = this.config.components;
      const closeButton = this.dom.createElement(button.selector);
      const selectAllButton = this.dom.createElement<HTMLElement & BroConfiguredElement>(button.selector);

      toolbarSelection?.beforeRender?.(closeButton, selectAllButton);

      this.renderCloseButton(closeButton);
      this.renderSelectAll(selectAllButton);
    }

    // The buttons; the toolbar of the selection has no search
    this.appendToolbarContent(
      ...(this.selection ? [] : [this.renderSearchButton()]),

      ...this.renderButtons()
    );

    this.querySelectorAll(<string>this.config.components.dropdown?.selector).forEach(broDropdown => {
      broDropdown.replaceWith(broDropdown.children[0]);
    });

    this.events();
  }

  connectedCallback(): void {
    // An element of a prerendered table keeps its markup until the table renders its own elements in its place
    if (isPrerendered(this)) {
      return;
    }

    if (this.rendered) {
      return;
    }

    this.rendered = true;

    this.render();
  }

  attributeChangedCallback(): void {
    if (this.titleEl) {
      this.titleEl.textContent = this.getAttribute('selection') ?? this.getAttribute('title');
    }

    this.updateSelectAll();
  }

  appendToolbarContent(...nodes: (Node | string)[]): void {
    if (!this.navContentEl) {
      this.navContentEl = <HTMLElement>this.querySelector(`.${this.contentClassName}`);
    }

    this.navContentEl
      .append(...nodes);
  }

  /** The toolbar of the selection: with the close button before the title and without the search. */
  private get selection(): boolean {
    return this.hasAttribute('selection');
  }

  /** The nodes of the toolbar in the document of its element, as of a server DOM in a prerender. */
  private get dom(): BroDom {
    return new BroDom(this.ownerDocument);
  }

  /**
   * A link of the toolbar.
   * @param buttonTitle - the title of the link
   * @param word - the words after the title, as visually hidden text, as for Orders; none without a title
   * @param iconHTML - the icon before the title
   * @param className - a class of the link
   */
  private templateToolbarButton(buttonTitle: string, word: string, iconHTML?: string, className?: string): HTMLElement {
    // A link says what it is with visually hidden text: Lighthouse reads the text of a link, not its label. The word of
    // the role button repeats the role of the link to a screen reader, so only the text of the link keeps it
    const hidden = (word === this.config.texts.buttonRole) ? ' aria-hidden="true"' : '';
    const wordHTML = (buttonTitle && word) ? `<span class="${escape(broVisuallyHidden)}"${hidden}> ${escape(word)}</span>` : '';

    // The link acts on the table and goes nowhere: a button, as Bootstrap has a link with the classes of a button
    return this.dom.createFromHTML(`
      <li class="${escape(this.css.navbarCollapse.ul.li.className)}">
        <a class="${escape(this.css.navbarCollapse.ul.li.a.className)}${className ? ` ${escape(className)}` : ''}" href=""
           role="button">
           ${iconHTML || ''}${escape(buttonTitle)}${wordHTML}
        </a>
      </li>`);
  }

  /** The close button of the toolbar of the selection takes the place before the title. */
  private renderCloseButton(closeButton: HTMLElement): void {
    closeButton.setAttribute('label', this.config.texts.toolbarSelection.close);
    closeButton.classList.add('bro-toolbar-selection-close');
    // The action of a vanilla button without an event type is nothing to the application
    closeButton.addEventListener(events.actionEvent, event => event.stopPropagation());

    closeButton.addEventListener('click', () => {
      this.dispatchEvent(
        new CustomEvent(events.toolbarEvent, {
          bubbles: true,
          composed: true,
          detail: events.toolbarSelectionCloseEvent
        })
      );
    });

    this.querySelector('.bro-toolbar-title-space')!.replaceWith(closeButton);
  }

  /** The button Select all of the toolbar of the selection takes the place after the title. */
  private renderSelectAll(button: HTMLElement & BroConfiguredElement): void {
    button.config = this.config;
    button.setAttribute('button-title', ' ');
    button.classList.add('bro-toolbar-select-all');
    button.addEventListener(events.actionEvent, event => event.stopPropagation());

    button.addEventListener('click', () => {
      this.dispatchEvent(
        new CustomEvent(events.toolbarEvent, {
          bubbles: true,
          composed: true,
          detail: events.toolbarSelectionAllEvent
        })
      );
    });

    this.titleEl!.after(button);
    this.selectAllEl = button;
    this.updateSelectAll();
  }

  private updateSelectAll(): void {
    if (this.selectAllEl) {
      const selectAll = this.getAttribute('select-all');

      this.selectAllEl.hidden = !selectAll;
      this.selectAllEl.firstElementChild!.textContent = selectAll;
    }
  }

  private renderSearchButton(): HTMLElement {
    const broButton = this.dom.createElement<BroButton>(this.config.components.button.selector);

    this.config.components.toolbarMain.beforeRender?.(broButton, this.config.texts.search);

    const buttonTitle = broButton.getAttribute('button-title') ?? '';

    // The search says what it searches: the rows of the table that the toolbar names
    return this.templateToolbarButton(buttonTitle, this.config.texts.searchRole(this.config.toolbarTitle), broButton.iconHTML, 'bro-toolbar-button-search');
  }

  private renderButtons(): HTMLElement[] {
    // The table gives the toolbar of the selection its buttons as JSON: they depend on the selected rows
    const buttons: (BroButton | BroDropdown)[] = this.selection ? JSON.parse(this.getAttribute('buttons') ?? '[]') : (this.config.components.toolbarMain.buttons ?? []);

    return buttons.map(button => {
      if (button.mode === 'navbar-dropdown') {
        const broDropdown: HTMLElement = this.dom.createElement(<string>this.config.components.dropdown?.selector);

        (<BroConfiguredElement>broDropdown).config = this.config;

        broDropdown.setAttribute('mode', 'navbar-dropdown');
        broDropdown.setAttribute('button-title', button.buttonTitle);
        broDropdown.setAttribute('options', JSON.stringify(button.options));

        // The menu sends the value of its option as a toolbar action. The toolbar puts the markup of the menu in place
        // of its element (render), so the element sends its value out of the DOM, and only its own listener hears it
        broDropdown.addEventListener('value', (event: Event) => {
          this.dispatchEvent(
            new CustomEvent(events.toolbarEvent, {
              bubbles: true,
              composed: true,
              detail: (<CustomEvent>event).detail
            })
          );
        });

        return broDropdown;
      } else {
        const buttonEl = this.templateToolbarButton(button.buttonTitle, this.config.texts.buttonRole, button.iconHTML);

        // A config button sends its eventType as a toolbar action, as the Material toolbar does
        buttonEl.querySelector('a')?.addEventListener('click', () => {
          this.dispatchEvent(
            new CustomEvent(events.toolbarEvent, {
              bubbles: true,
              composed: true,
              detail: (<BroButton>button).eventType
            })
          );
        });

        return buttonEl;
      }
    });
  }
}
