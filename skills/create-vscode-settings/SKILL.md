---
name: create-vscode-settings
description: Create .vscode/settings.json for the current project with its own window colors and title, so each project's VS Code window is easy to tell apart.
argument-hint: "[color, emoji, or display name]"
disable-model-invocation: true
---

Give this project a recognizable VS Code window by writing `.vscode/settings.json` at the repo root. Don't ask questions; choose sensible values, and let the user adjust afterwards.

**1. Choose the values.** Anything the user passed as an argument wins. Otherwise:

- **Name:** the project's display name from README.md, CLAUDE.md, or the manifest. Fall back to the folder name in title case.
- **Emoji:** one that suits the project, preferring one it already uses.
- **Base color:** the project's own brand color (stylesheet, theme config, or `theme-color` meta tag), darkened if needed. If it has none, pick a color that suits the project. Check `.vscode/settings.json` in sibling folders of the repo and avoid a hue already used there.
- **Dark color:** a darker shade of the base color, about 70% of its brightness.
- **Text:** `#ffffff` on both colors, or a brand accent. Every text and background pair needs a contrast ratio of at least 4.5:1.

**2. Write the file:**

```json
{
  "workbench.colorCustomizations": {
    "titleBar.activeBackground": "<base>",
    "titleBar.activeForeground": "<text>",
    "titleBar.inactiveBackground": "<dark>",
    "titleBar.inactiveForeground": "#cccccc",
    "activityBar.background": "<dark>",
    "activityBar.foreground": "<text or accent>",
    "statusBar.background": "<base>",
    "statusBar.foreground": "<text>"
  },
  "window.title": "<emoji> <Name> — ${activeEditorShort}"
}
```

`${activeEditorShort}` is a VS Code variable; write it literally.

If the file already exists, add only the keys that are missing and keep every other setting and comment. Replace an existing color or title only if the user asked to change it.

**3. Report** the name, emoji, and colors in one line. If `git check-ignore .vscode/settings.json` matches, add that the file is ignored by git and stays local; don't change `.gitignore`.
