# shinui (CLI)

Zero-dependency CLI to eject ShinUI component and hook source code directly into your project — the shadcn/ui distribution model for the ShinUI library.

## Usage

```bash
bunx shinui init            # create shinui.json and wire token stylesheet imports
bunx shinui add button      # eject component source (dependencies are pulled automatically)
bunx shinui add use-debounce
bunx shinui list            # browse available components, charts, and hooks
bunx shinui diff            # compare ejected code against the upstream registry
```

Ejected code imports your local utilities (configured in `shinui.json`), so you own and can modify everything.

## Registry

All components, charts, hooks, and shared utilities from `@punctul/core`, `@punctul/primitives`, and `@punctul/shared` are available. Run `bunx shinui list` for the full catalog.

## License

MIT © ShinUI
