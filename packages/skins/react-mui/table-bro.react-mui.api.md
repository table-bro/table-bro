# The public types of table-bro.react-mui

Written by `npm run check:api -- --update` from the types of the build, without their comments.

```ts
import { BroHTMLElement } from "@table-bro/core";
import { Theme } from "@mui/material/styles";
import { ReactNode } from "react";
export declare function setMuiTheme(theme: Theme): void;
export declare abstract class BroMuiElement extends BroHTMLElement {
    protected readonly detached: boolean;
    private container;
    private moving;
    private root;
    protected abstract content(): ReactNode;
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected update(): void;
    private tree;
    private renderMarkup;
    protected unmounted(): void;
    protected emit<T>(type: string, detail: T): void;
}
interface BroTagsTexts {
    empty: string;
}
export declare function setTagsTexts(texts: Partial<BroTagsTexts>): void;
export declare const muiSkinConfig: {
    themeAttribute: string;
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
        "bro-mui-tags": string;
        "bro-mui-switch": string;
    };
};
export declare function withTags(options?: {
    texts?: Partial<BroTagsTexts>;
}): void;
export declare function withRowContextMenu(): void;
export declare function withRowSelection(): void;
export declare function withSwitch(): void;
export type { BroTagsTexts };
```
