# svg-to-excalidraw

Library to convert SVG to Excalidraw's file format.

## ✨ Recent Improvements

This fork includes major enhancements:
- ✅ **CSS Stylesheet Support** - Extracts colors and styles from `<style>` tags
- ✅ **Text Element Support** - Converts `<text>` and `<foreignObject>` to Excalidraw text
- ✅ **Improved Color Handling** - Properly handles `!important`, `none`, and transparent colors
- ✅ **Better Mermaid Support** - Flowcharts now convert with correct colors and labels

See [docs/IMPROVEMENTS.md](./docs/IMPROVEMENTS.md) for detailed information.

## :floppy_disk: Installation

### As a Library

```bash
npm install svg-to-excalidraw
```

### As a CLI Tool

```bash
npm install -g svg-to-excalidraw
```

## :beginner: Usage

### Command Line Interface

Convert SVG files to Excalidraw format from the command line:

```bash
# Basic usage - output to stdout
svg-to-excalidraw input.svg

# Save to a file
svg-to-excalidraw input.svg -o output.excalidraw

# Pretty print the JSON output
svg-to-excalidraw input.svg -p -o output.excalidraw

# Read from stdin
cat input.svg | svg-to-excalidraw -

# Show help
svg-to-excalidraw --help
```

**Options:**
- `-o, --output <file>` - Output file path (default: stdout)
- `-p, --pretty` - Pretty print the JSON output
- `-V, --version` - Output the version number
- `-h, --help` - Display help

### Programmatic Usage

```typescript
import svgToEx from "svg-to-excalidraw";

const heartSVG = `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <path d="M 10,30
           A 20,20 0,0,1 50,30
           A 20,20 0,0,1 90,30
           Q 90,60 50,90
           Q 10,60 10,30 z"/>
</svg>
`;

const { hasErrors, errors, content } = svgToEx.convert(heartSVG);

// SVG parsing errors are propagated through.
if (hasErrors) {
  console.error(errors);
  return;
}

navigator.clipboard.writeText(content);

// the heart excalidraw json is now copied to your clipboard.
// Just Paste it into your Excalidraw session!
```

## :game_die: Running tests

TODO.

### :building_construction: Local Development

#### Building the Project

```bash
yarn build

# Build and watch whenever a file is updated
yarn build:watch
```

## :busts_in_silhouette: Contributing

Pull requests are welcome. For major changes, please [open an issue](https://github.com/excalidraw/svg-to-excalidraw/issues) first to discuss what you would like to change.

## 📚 Documentation

Comprehensive documentation is available in the [docs/](./docs/) directory:

- **[IMPROVEMENTS.md](./docs/IMPROVEMENTS.md)** - Technical overview of all enhancements
- **[CSS_PARSER_API.md](./docs/CSS_PARSER_API.md)** - API reference for the CSS parser
- **[MIGRATION_GUIDE.md](./docs/MIGRATION_GUIDE.md)** - Upgrade guide for users

## 🎨 Mermaid Flowchart Support

This version has excellent support for Mermaid flowcharts:

```mermaid
flowchart TD
    Start([Start]) --> Process[Process data]
    Process --> Decision{Valid?}
    Decision -->|Yes| Success([Success])
    Decision -->|No| Error([Error])
```

Converts with:
- ✅ Correct node colors (purple, green, salmon, yellow)
- ✅ All text labels visible
- ✅ Diamond shapes for decisions
- ✅ Oval shapes for start/end nodes
- ✅ Connection lines properly colored
