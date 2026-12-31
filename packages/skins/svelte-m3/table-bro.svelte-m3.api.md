# The public types of table-bro.svelte-m3

Written by `npm run check:api -- --update` from the types of the build, without their comments.

```ts
import { BroHTMLElement } from "@table-bro/core";
import { Component, Snippet } from "svelte";
type BroM3SvelteProps = Record<string, unknown>;
type BroM3SvelteServerRender = (component: Component<never>, props: BroM3SvelteProps) => string;
export declare class BroM3SveltePart {
    private changed;
    private readonly instance;
    private readonly markup;
    private readonly values;
    constructor(component: Component<never>, target: Element, props: BroM3SvelteProps, server?: BroM3SvelteServerRender);
    set(props: BroM3SvelteProps): void;
    takeChange(): boolean;
    destroy(): void;
}
export declare class BroM3SvelteMarkup {
    private html;
    private snippet;
    of(html: string): Snippet;
}
export declare abstract class BroM3SvelteElement extends BroHTMLElement {
    private container;
    private moving;
    private parts;
    private server;
    protected abstract render(container: HTMLElement): void;
    protected abstract refresh(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected update(): void;
    private refreshParts;
    protected mountPart(component: Component<never>, target: Element, props: BroM3SvelteProps): BroM3SveltePart;
    protected get serverRendered(): boolean;
    protected unmounted(): void;
    protected emit<T>(type: string, detail: T): void;
}
interface BroTagsTexts {
    empty: string;
}
export declare function setTagsTexts(texts: Partial<BroTagsTexts>): void;
export declare const m3SvelteSkinConfig: {
    css: {
        table: {
            className: string;
            thead: {
                tr: {
                    className: string;
                    th: {
                        className: string;
                    };
                };
            };
            tbody: {
                tr: {
                    className: string;
                    td: {
                        className: string;
                    };
                };
            };
        };
        shadow: {
            className: string;
        };
    };
    components: {
        button: {
            selector: string;
            iconSelector: string;
            beforeRender: (element: Element, value: string) => void;
        };
        checkbox: {
            selector: string;
        };
        filterDrawer: {
            beforeRender: (closeButton: Element) => void;
        };
        fontIcon: {
            html: (materialIcon: string) => string;
        };
        paginator: {
            selector: string;
            inputsAsProperties: true;
        };
        progressBar: {
            selector: string;
        };
        rowContextMenu: {
            selector: string;
            beforeRender: (button: Element) => void;
        };
        sortHeader: {
            selector: string;
            contentSelector: string;
        };
        state: {
            fontIcon: true;
            states: {
                loading: [
                    string,
                    string
                ];
                "no-data": [
                    string,
                    string
                ];
                "not-found": [
                    string,
                    string
                ];
                fail: [
                    string,
                    string
                ];
            };
        };
        switch: {
            selector: string;
        };
        textEllipsis: {
            selector: string;
        };
        toast: {
            beforeRender: (_actionButton: Element, closeButton: Element) => void;
        };
        toolbar: {
            selector: string;
        };
        toolbarMain: {
            selector: string;
        };
        toolbarSearch: {
            beforeRender: (backButton: Element, clearButton: Element) => void;
        };
    };
    elements: {
        "bro-m3-svelte-tags": string;
        "bro-m3-svelte-switch": string;
    };
};
type BroM3SvelteTooltipPosition = "above" | "right";
interface BroM3SvelteTooltipOptions {
    position?: BroM3SvelteTooltipPosition;
    host?: HTMLElement;
}
export declare function attachM3SvelteTooltip(target: HTMLElement, text: string | (() => string), options?: BroM3SvelteTooltipOptions): () => void;
export declare function withTags(options?: {
    texts?: Partial<BroTagsTexts>;
}): void;
export declare function withRowContextMenu(): void;
export declare function withRowSelection(): void;
export declare function withSwitch(): void;
export type { BroM3SvelteProps, BroM3SvelteTooltipOptions, BroM3SvelteTooltipPosition, BroTagsTexts };
```
