/**
 * The text of the items of a menu: the label large text of Material 3, as the menu of mat, by the subtitle2 text of the
 * theme, 14px in the medium weight, on a line of 20px. The items of MUI have the body1 text of 16px.
 */
export const menuItemText = {variant: 'subtitle2', sx: {lineHeight: '1.25rem'}} as const;

/** The title of a group of the context menu of a row: the title small text of Material 3, as in mat. */
export const menuHeaderText = {typography: 'subtitle2', color: 'text.secondary', lineHeight: '1.25rem', py: 1} as const;

/** The text at the end of an item, as its shortcut. */
export const menuTrailingText = {variant: 'body2', sx: {color: 'text.secondary', ml: 'auto', pl: 3}} as const;
