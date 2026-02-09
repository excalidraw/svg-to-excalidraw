# CSS Parser API Reference

## Overview

The CSS parser (`src/css-parser.ts`) provides functionality to parse and apply CSS stylesheets from SVG `<style>` tags to SVG elements during conversion.

## Classes

### `CSSParser`

Main class for parsing CSS and matching rules to elements.

#### Constructor

```typescript
constructor(cssText: string)
```

Parses CSS text and stores rules for later matching.

**Parameters:**
- `cssText: string` - Raw CSS text from `<style>` tags

**Example:**
```typescript
const css = `
  .node rect { fill: #ECECFF; stroke: #9370DB; }
  #my-svg text { fill: #333; }
`;
const parser = new CSSParser(css);
```

#### Methods

##### `getComputedStyles(element: Element): Map<string, string>`

Returns computed styles for an element by matching CSS rules.

**Parameters:**
- `element: Element` - SVG element to get styles for

**Returns:**
- `Map<string, string>` - Property name to value map

**Example:**
```typescript
const styles = parser.getComputedStyles(rectElement);
const fill = styles.get('fill'); // "#ECECFF"
const stroke = styles.get('stroke'); // "#9370DB"
```

**Notes:**
- Returns all matching rules in cascade order
- Later rules override earlier ones
- Does not compute inherited properties
- Strips `!important` flags automatically

##### `matchesSelector(element: Element, selector: string): boolean` (private)

Tests if an element matches a CSS selector.

**Supported Selectors:**
- Element: `rect`, `circle`, `text`
- Class: `.node`, `.label-container`
- ID: `#my-svg`, `#flowchart-Start`
- Descendant: `#my-svg .node rect`
- Multiple: `rect, circle, ellipse` (via constructor splitting)

**Not Supported:**
- Pseudo-selectors: `:hover`, `:first-child`
- Attribute selectors: `[attr=value]`
- Combinators: `>` (child), `+` (adjacent), `~` (sibling)

## Functions

### `getCSSParser(root: Document): CSSParser | null`

Factory function that creates and caches a CSS parser for an SVG document.

**Parameters:**
- `root: Document` - Parsed SVG document

**Returns:**
- `CSSParser | null` - Cached parser instance, or null if no styles found

**Example:**
```typescript
const svgDOM = parser.parseFromString(svgString, "image/svg+xml");
const cssParser = getCSSParser(svgDOM);

if (cssParser) {
  const styles = cssParser.getComputedStyles(element);
}
```

**Caching:**
- Parser is created once per module load
- Call with same document returns cached instance
- Reduces parsing overhead for large SVGs

## Usage in Walkers

CSS parser is passed to all element walkers via `WalkerArgs`:

```typescript
type WalkerArgs = {
  root: Document;
  tw: TreeWalker;
  scene: ExcalidrawScene;
  groups: Group[];
  cssParser: CSSParser | null;  // Added
};
```

Use in walker functions:

```typescript
rect: (args: WalkerArgs) => {
  const { tw, scene, groups, cssParser } = args;
  const el = tw.currentNode as Element;

  // Get styles with CSS fallback
  const attrs = presAttrs(el, groups, cssParser);

  // attrs now contains fill, stroke, etc. from CSS if not in attributes
  const rect: ExcalidrawRectangle = {
    ...createExRect(),
    ...attrs,
    // ...
  };
}
```

## Usage in Attributes Module

The `attributes.ts` module provides helper functions:

### `getWithCSS(el: Element, attr: string, cssParser: CSSParser | null, backup?: string): string`

Gets attribute value with CSS fallback.

**Resolution Order:**
1. Direct SVG attribute: `el.getAttribute(attr)`
2. Inline style: `style="attr: value"`
3. CSS rules (if cssParser provided)
4. Backup value (if provided)

**Example:**
```typescript
const fill = getWithCSS(el, "fill", cssParser, "#000000");
// Checks: fill="...", style="fill: ...", CSS rules, then "#000000"
```

### `presAttrsToElementValues(el: Element, cssParser: CSSParser | null = null): Partial<ExcalidrawElementBase>`

Converts SVG presentation attributes to Excalidraw element properties.

**Example:**
```typescript
const attrs = presAttrsToElementValues(element, cssParser);
// Returns: { strokeColor: "#9370DB", backgroundColor: "#ECECFF", ... }
```

## Parsing Details

### CSS Cleaning

Before parsing, the CSS text is cleaned:
1. Remove comments: `/* ... */`
2. Remove @keyframes rules
3. Remove other @ rules (@media, @import, etc.)

### Declaration Parsing

Each rule is parsed into:
```typescript
{
  selector: "#my-svg .node rect",
  declarations: Map {
    "fill" => "#ECECFF",
    "stroke" => "#9370DB",
    "stroke-width" => "1px"
  }
}
```

### Important Flag Handling

The `!important` flag is stripped during parsing:
```css
fill: #ffe1e1 !important;
```

Becomes:
```typescript
declarations.set("fill", "#ffe1e1");
```

## Selector Matching Algorithm

```typescript
matchesSelector(element, "#my-svg .node rect"):
  1. Split selector: ["#my-svg", ".node", "rect"]
  2. Check if element matches "rect" → yes
  3. Walk up to parent, check if matches ".node" → yes
  4. Walk up to parent, check if matches "#my-svg" → yes
  5. Return true (all parts matched)
```

## Performance

### Complexity
- Parsing: O(n) where n = CSS text length
- Matching: O(s * d) where s = selector parts, d = DOM depth
- Caching: O(1) after first parse

### Optimization Tips
1. Use cached parser (via `getCSSParser`)
2. Limit nesting depth in selectors
3. Use simple selectors when possible
4. Avoid complex regex patterns

## Limitations

### Selector Support
- ❌ Pseudo-classes (`:hover`, `:first-child`)
- ❌ Attribute selectors (`[attr="value"]`)
- ❌ Child combinator (`>`)
- ❌ Adjacent sibling (`+`)
- ❌ General sibling (`~`)
- ✅ Descendant (space)
- ✅ Element, class, ID selectors

### CSS Features
- ❌ CSS variables (`--custom-property`)
- ❌ `calc()`, `var()` functions
- ❌ Media queries
- ❌ Inheritance computation
- ❌ Specificity ordering (uses source order)
- ✅ Multiple selectors (comma-separated)
- ✅ `!important` (stripped)

### SVG-Specific
- ✅ Presentation attributes (`fill`, `stroke`, etc.)
- ❌ SVG-specific properties (`marker-end`, `clip-path`)
- ❌ Transform origins
- ❌ Gradient/pattern references

## Error Handling

The parser is designed to be fault-tolerant:
- Invalid selectors are ignored (don't throw)
- Malformed declarations are skipped
- Missing properties return empty string
- Null parser is handled gracefully (returns backup values)

## Examples

### Basic Usage

```typescript
// Parse CSS
const css = `
  rect { fill: blue; }
  .highlight { stroke: red; }
`;
const parser = new CSSParser(css);

// Match element
const rect = document.querySelector('rect.highlight');
const styles = parser.getComputedStyles(rect);

console.log(styles.get('fill'));   // "blue"
console.log(styles.get('stroke')); // "red"
```

### With Attributes Module

```typescript
import { getWithCSS } from './attributes';
import { getCSSParser } from './css-parser';

const cssParser = getCSSParser(svgDOM);
const fill = getWithCSS(element, 'fill', cssParser, '#000000');
```

### In Walker

```typescript
const walkers = {
  rect: (args: WalkerArgs) => {
    const { tw, scene, groups, cssParser } = args;
    const el = tw.currentNode as Element;

    // Automatically applies CSS styles
    const attrs = presAttrs(el, groups, cssParser);

    const rect: ExcalidrawRectangle = {
      ...createExRect(),
      ...attrs,
      // CSS fill/stroke are now in attrs
    };
  }
};
```

## Testing

To test CSS parsing:

```typescript
// Test CSS with important flags
const css = `
  .start rect { fill: #e1f5e1 !important; }
`;
const parser = new CSSParser(css);

const startRect = svgDOM.querySelector('.start rect');
const styles = parser.getComputedStyles(startRect);

console.log(styles.get('fill')); // "#e1f5e1" (without !important)
```

## Debugging

Enable debug output:

```typescript
// In css-parser.ts, add logging:
getComputedStyles(element: Element): Map<string, string> {
  const computed = new Map<string, string>();

  for (const rule of this.rules) {
    if (this.matchesSelector(element, rule.selector)) {
      console.log(`Matched: ${rule.selector}`, rule.declarations);
      rule.declarations.forEach((value, property) => {
        computed.set(property, value);
      });
    }
  }

  return computed;
}
```
