# OpenScreenStudio Plugins

This directory contains plugins for OpenScreenStudio.

## Plugin Structure

```
plugins/
└── my-plugin/
    ├── manifest.json      # Plugin metadata
    ├── main.js            # Main plugin code
    ├── frontend/          # Optional UI components
    │   ├── index.html
    │   └── script.js
    └── README.md
```

## Manifest Format

```json
{
  "id": "my-plugin",
  "name": "My Plugin",
  "version": "1.0.0",
  "description": "Description of my plugin",
  "author": "Your Name",
  "hooks": ["on_capture_frame", "on_timeline_analyze"]
}
```

## Available Hooks

- `on_capture_frame` - Modify video frames during capture
- `on_timeline_analyze` - Add custom timeline analysis
- `on_render_frame` - Apply effects during render
- `on_export_start` - Customize export options
- `on_export_complete` - Post-export processing
