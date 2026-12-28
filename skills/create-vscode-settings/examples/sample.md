# Example: create-vscode-settings

## Invocation

```
/create-vscode-settings
/create-vscode-settings dark green, 🌲
```

Runs only when typed; Claude doesn't start it on its own.

## Sample result

For a project with a navy brand color and a gold accent:

```json
{
  "workbench.colorCustomizations": {
    "titleBar.activeBackground": "#000080",
    "titleBar.activeForeground": "#ffffff",
    "titleBar.inactiveBackground": "#00005c",
    "titleBar.inactiveForeground": "#cccccc",
    "activityBar.background": "#00005c",
    "activityBar.foreground": "#ffcc00",
    "statusBar.background": "#000080",
    "statusBar.foreground": "#ffffff"
  },
  "window.title": "🐿️ Squalrus — ${activeEditorShort}"
}
```

**Claude confirms:** "Created .vscode/settings.json: 🐿️ Squalrus, navy `#000080` / `#00005c` with gold icons."
