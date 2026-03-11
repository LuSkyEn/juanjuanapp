# Theme Folder

This folder is the only place you need to touch to add or update themes.

## Add a new theme

1. Open `themes.js`.
2. Add one object under `window.APP_THEMES`.
3. Give it:
   - `label`: display name in the selector
   - `tokens`: CSS variable map

Required tokens:

- `--bg`
- `--surface`
- `--surface-strong`
- `--text`
- `--muted`
- `--primary`
- `--primary-strong`
- `--accent`
- `--accent-strong`
- `--success`
- `--danger`
- `--shadow`

After save, refresh the page. The new theme will appear automatically.
