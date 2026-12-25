# Crown Symbols

The interface icons of Crown Car Wash & Cafe: 135 icons, each drawn in 3 weights, 4 sizes and 2 styles.

| | |
|---|---|
| Styles | `outline` (the main version), `solid` |
| Weights | 200, 300 (default), 400 |
| Sizes | 20, 24, 40, 48 px. Each size is its own drawing |

## Find a file

```
icons/<style>/<weight>/<size>px/<name>_wght<weight>_<size>px.svg
icons/outline/300/24px/suv_wght300_24px.svg
icons/solid/300/24px/suv_wght300fill1_24px.svg
```

`icons.json` lists every icon with its English and Arabic name, its group, and whether to flip it in Arabic layouts.

## Use an icon

- The colour is `currentColor`, so an icon takes the text colour around it.
- Use the file that matches the size on screen. Do not scale a 24 px file up to 48.
- Use one weight per screen.
- Icons with `"mirror_in_arabic": true` flip left to right in Arabic: `transform: scaleX(-1)`.

## Website

**https://crown-symbols.vercel.app**

Search, preview, copy and download. Every push to `main` updates it. Built with Vite, React, Tailwind and [shadcn/ui](https://ui.shadcn.com).

```bash
npm install
```

```bash
npm run dev
```

- `scripts/data.mjs` prepares the icon data and the download zip from `icons/`. It runs before every build, and stops if an icon file is missing or malformed.
- The layout follows the shadcn `sidebar-15` block. Components in `src/components/ui` are used as they come, with no edits. Crown colours and fonts are set only through the theme in `src/index.css`.
- `npm run build:claude` makes a private preview that runs inside Claude.
- `.mcp.json` connects Claude to the shadcn MCP server when a session starts in this folder.

## Change or add an icon

The drawings are code, so one change updates every weight and size.

```bash
pip install -r source/requirements.txt
```

```bash
python source/export.py
```

```bash
python source/audit.py
```

- `source/icons.py` draws each icon on a 24 grid from its line weight.
- `source/export.py` writes `icons/` and `icons.json`. To add an icon, also add its name to `GROUPS` there.
- `source/audit.py` checks the live area, line weight, gaps, and that no size lost a part.

The 15 busiest icons, including the cars, stop at a slightly finer line at weight 400 so their gaps stay open.

## Ownership

The icons and the Crown logo are brand assets of Crown Car Wash & Cafe. They are not licensed for other use.
