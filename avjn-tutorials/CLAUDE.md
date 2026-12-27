# Tutorials app

Shared rules are in `../CLAUDE.md`. This folder adds:

- `docs/tutorial-rules.json`: content, reading tools and the content menu.
- `docs/CONTENT-GUIDE.md`: how to write tutorial content.
- `docs/component-tags.md`: component tags.
- Unit tests sit next to the file they test in `src/` (shared helpers in `src/test/`). Browser tests stay in `tests/e2e/`.

Options > Application > Instructions in the app shows `../CLAUDE.md` and `docs/tutorial-rules.json` together, so change the files, not the app.
