<!-- AUTO-GENERATED from apps/docs/content/hooks/use-dismiss/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useDismiss

> Headless utility hook · [Live documentation](/docs/hooks/use-dismiss)

Light-dismiss handler listening to outside pointer clicks and Escape key presses for popovers and dialogs.

## Installation

Eject the source into your project:

```bash
npx shinui add use-dismiss
```

Or import the published package:

```tsx
import { useDismiss } from "@punctul/primitives/a11y";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| ref * | RefObject<HTMLElement \| null> | — | Target container ref to guard from clicks and focus |
| onDismiss * | (event?: Event) => void | — | Callback triggered when user clicks outside or presses Escape |
| enabled | boolean | true | Whether dismiss listeners are active |
| ignoreRefs | Array<RefObject<HTMLElement \| null>> | [] | Refs to ignore on outside clicks (e.g. popover trigger button) |
| escapeKey | boolean | true | Whether pressing Escape triggers dismissal |
| outsidePress | boolean | true | Whether clicking outside container triggers dismissal |
| ignoreSecondaryPointerDown | boolean | false | Ignore secondary-button (right-click) pointerdown events so context menus can re-anchor without immediately dismissing |
| focusOut | boolean | false | Dismiss when focus leaves the container and its ignore refs (for example, Tab navigation) |
| restoreFocusOnEscape | RefObject<HTMLElement \| null> \| undefined | undefined | Element refocused after an Escape dismissal; outside presses keep focus where it landed |

## Return value

Signature: `void`

## Source

/docs/hooks/use-dismiss
