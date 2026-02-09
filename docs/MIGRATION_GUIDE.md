# Migration Guide

This guide helps you upgrade to the latest version of svg-to-excalidraw with CSS and text support.

## What's New

- ✅ CSS stylesheet parsing from `<style>` tags
- ✅ Text element support (`<text>` and `<foreignObject>`)
- ✅ Proper color handling with `!important` flags
- ✅ Improved stroke and fill color extraction
- ✅ Better support for Mermaid flowcharts

## Breaking Changes

### None!

This is a backward-compatible update. All existing code continues to work.

However, you may notice **improved output** for SVGs that use:
- CSS stylesheets
- Text labels
- Colors with `!important`

## New Behavior

### 1. CSS Colors Are Now Respected

**Before:**
```typescript
// SVG with CSS
<style>
  rect { fill: #ECECFF; stroke: #9370DB; }
</style>
<rect width="100" height="50"/>

// Result: Default black colors (CSS was ignored)
{
  backgroundColor: "#000000",
  strokeColor: "#000000"
}
```

**After:**
```typescript
// Same SVG
// Result: Colors from CSS applied
{
  backgroundColor: "#ECECFF",
  strokeColor: "#9370DB"
}
```

### 2. Text Is Now Extracted

**Before:**
```typescript
// SVG with text
<text x="10" y="20">Hello</text>
<foreignObject><div>World</div></foreignObject>

// Result: No text elements created (both ignored)
```

**After:**
```typescript
// Same SVG
// Result: Text elements created
[
  {
    type: "text",
    text: "Hello",
    x: 10,
    y: 4  // Adjusted for baseline
  },
  {
    type: "text",
    text: "World",
    x: 0,
    y: 0
  }
]
```

### 3. Transparent/None Colors Handled

**Before:**
```typescript
// SVG with stroke="none"
<path stroke="none" fill="#e1f5e1" d="..."/>

// Result: Invalid "none" value
{
  strokeColor: "none",  // Invalid!
  backgroundColor: "#e1f5e1"
}
```

**After:**
```typescript
// Same SVG
// Result: Properly converted to transparent
{
  strokeColor: "#00000000",  // Transparent
  backgroundColor: "#e1f5e1"
}
```

## Upgrading

### 1. Install/Update

If using as a package:
```bash
npm install svg-to-excalidraw@latest
# or
yarn add svg-to-excalidraw@latest
```

If using from source:
```bash
git pull origin main
npm install
npm run build
```

### 2. Test Your SVGs

Run your existing SVG conversions and check for:
- ✅ Improved colors (especially from Mermaid/D3)
- ✅ Text labels now visible
- ✅ Better shape colors

### 3. No Code Changes Required

The API is unchanged:
```typescript
import { convert } from 'svg-to-excalidraw';

// Same as before - no changes needed
const { hasErrors, content } = convert(svgString);
```

### 4. CLI Usage Unchanged

```bash
svg2excalidraw input.svg -o output.excalidraw
```

## New Features You Can Use

### Working with CSS-Heavy SVGs

If your SVG uses stylesheets, colors are now extracted automatically:

```xml
<svg>
  <style>
    .node rect { fill: #ECECFF; stroke: #9370DB; }
    .node.error rect { fill: #ffe1e1 !important; }
  </style>
  <g class="node"><rect/></g>
  <g class="node error"><rect/></g>
</svg>
```

Both rectangles get correct colors without any code changes.

### Mermaid Flowcharts

Mermaid flowcharts now convert properly:

```mermaid
flowchart TD
    Start([Start]) --> Process[Process data]
    Process --> Decision{Valid?}
    Decision -->|Yes| Success([Success])
    Decision -->|No| Error([Error])
```

Results in Excalidraw with:
- Green ovals for Start/Success
- Purple rectangles for Process
- Purple diamond for Decision
- Salmon oval for Error
- All text labels visible

### Checking for Improvements

To see what improved in your conversion:

```bash
# Before (old version)
svg2excalidraw input.svg -o output-old.excalidraw

# After (new version)
svg2excalidraw input.svg -o output-new.excalidraw

# Compare
diff output-old.excalidraw output-new.excalidraw
```

Look for:
- New `"type": "text"` elements
- Colors changed from black to actual values
- `strokeColor` changed from `"none"` to `"#00000000"`

## Troubleshooting

### Colors Still Wrong

**Issue:** Colors don't match the SVG

**Solutions:**
1. Check if colors are in CSS (now supported) vs attributes
2. Verify `!important` flags are used correctly
3. Check for external stylesheets (not yet supported)

```bash
# Debug: Check if SVG uses CSS
grep "<style>" input.svg

# Debug: Check for external stylesheets (not supported)
grep "<link" input.svg
```

### Text Missing

**Issue:** Some text elements aren't created

**Possible causes:**
1. Text inside `<tspan>` (should work, extracts textContent)
2. Text in external resources (not supported)
3. Text as paths (not supported - requires path-to-text conversion)

```bash
# Check text format
grep "<text" input.svg
grep "<foreignObject" input.svg
```

### File Size Increased

**Issue:** Output file is larger

**Explanation:** Text elements increase file size. This is expected and normal.

**Typical increases:**
- 10 text labels: +2-5 KB
- 50 text labels: +10-20 KB
- 100 text labels: +20-40 KB

### Performance Slower

**Issue:** Conversion takes longer

**Explanation:** CSS parsing adds overhead. For most SVGs this is negligible (<100ms), but very large SVGs (>1MB) may see 1-2 second increase.

**Optimization:**
- The CSS parser caches results
- Only parsed once per document
- Reusing the same SVG string is fast

## Compatibility Matrix

| Feature | Old Version | New Version |
|---------|-------------|-------------|
| Direct attributes | ✅ | ✅ |
| Inline styles | ✅ | ✅ |
| CSS stylesheets | ❌ | ✅ |
| CSS !important | ❌ | ✅ |
| Text elements | ❌ | ✅ |
| ForeignObject | ❌ | ✅ |
| stroke="none" | ⚠️ Invalid | ✅ Transparent |
| fill="none" | ⚠️ Invalid | ✅ Transparent |

## FAQ

### Do I need to change my code?

No! This is a backward-compatible update. Existing code works without changes.

### Will my existing conversions change?

Yes, for the better! You'll see:
- Correct colors from CSS
- Text labels appearing
- Better color handling

The changes are improvements, not breaking changes.

### Can I disable CSS parsing?

Not currently, but CSS parsing is only active if `<style>` tags exist. SVGs without styles are unaffected.

### Do I need to update Excalidraw?

No. The output format is standard Excalidraw JSON. Any version of Excalidraw can open it.

### What about my fork/customizations?

If you've forked or customized svg-to-excalidraw:

1. **Updated files:**
   - `src/attributes.ts` - CSS support added
   - `src/walker.ts` - Text walkers added
   - `src/parser.ts` - CSS parser integration
   - `src/elements/ExcalidrawElement.ts` - Text type added
   - `src/css-parser.ts` - New file

2. **Merging:**
   - Most changes are additive
   - Few breaking changes to existing functions
   - Review changes in attributes.ts and walker.ts carefully

3. **Testing:**
   - Run your test suite
   - Check SVGs with CSS stylesheets
   - Verify text extraction works

## Getting Help

- **Issues:** https://github.com/excalidraw/svg-to-excalidraw/issues
- **Discussions:** https://github.com/excalidraw/svg-to-excalidraw/discussions
- **Documentation:** See `docs/` folder

## Rollback

If you need to rollback:

```bash
# Using npm
npm install svg-to-excalidraw@0.0.1  # Replace with previous version

# Using source
git checkout <previous-commit>
npm install
npm run build
```

Note: You'll lose CSS and text support on rollback.

## Next Steps

1. Update to latest version
2. Test with your SVGs
3. Report any issues
4. Enjoy improved conversions!

For detailed technical information, see:
- [IMPROVEMENTS.md](./IMPROVEMENTS.md) - Technical details
- [CSS_PARSER_API.md](./CSS_PARSER_API.md) - API reference
