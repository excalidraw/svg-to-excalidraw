# CLI Implementation Summary

## Overview
Added a command-line interface to convert SVG files to Excalidraw format directly from the terminal.

## Implementation Steps

### 1. Dependencies Installation
```bash
npm install jsdom commander dommatrix
```

**Dependencies and their purposes:**
- **jsdom** (v28.0.0) - Provides browser DOM APIs in Node.js
- **commander** (v14.0.3) - CLI argument parsing and help text generation
- **dommatrix** (v0.1.1) - DOMMatrix polyfill (jsdom doesn't include this)

### 2. Created CLI Script
**File:** `bin/svg-to-excalidraw.js`

**Key components:**
```javascript
#!/usr/bin/env node

// Setup browser globals for Node.js
const { JSDOM } = require("jsdom");
const DOMMatrix = require("dommatrix");

const dom = new JSDOM();
global.DOMParser = dom.window.DOMParser;
global.NodeFilter = dom.window.NodeFilter;
global.Document = dom.window.Document;
global.Element = dom.window.Element;
global.document = dom.window.document;
global.DOMMatrix = DOMMatrix;  // Polyfill required
global.self = global;

// Import the library (UMD bundle)
const svgToEx = require("../dist/bundle.js");
```

**CLI Features:**
- File input or stdin (`-`)
- File output (`-o/--output`) or stdout
- Pretty-print JSON (`-p/--pretty`)
- Error handling and user feedback

### 3. Updated package.json
```json
{
  "bin": {
    "svg-to-excalidraw": "./bin/svg-to-excalidraw.js"
  },
  "files": [
    "dist/bundle.js",
    "bin/svg-to-excalidraw.js",
    "svg-to-excalidraw.d.ts"
  ]
}
```

### 4. Made script executable
```bash
chmod +x bin/svg-to-excalidraw.js
```

### 5. Updated build scripts
Changed from `yarn` to `npm` and added Node.js v25 compatibility fix.

## Errors Encountered and Solutions

### Error 1: `command not found: yarn`
**Problem:** Build scripts used `yarn` but it wasn't installed on the system.

**Solution:** Updated all scripts in package.json from `yarn` to `npm`:
```json
"build": "npm run clean && webpack --config webpack.config.js"
```

### Error 2: `error:0308010C:digital envelope routines::unsupported`
**Problem:** Node.js v25 uses OpenSSL 3.0 which removed legacy cryptographic algorithms. Webpack 5.52.0 uses the deprecated MD4 hash algorithm.

**Solution:** Added `NODE_OPTIONS=--openssl-legacy-provider` flag:
```json
"build": "NODE_OPTIONS=--openssl-legacy-provider npm run clean && NODE_OPTIONS=--openssl-legacy-provider webpack --config webpack.config.js"
```

**Why this works:** The flag enables legacy algorithms for compatibility with older packages.

### Error 3: `self is not defined`
**Problem:** Webpack UMD bundle expects `self` to be defined (browser global).

**Solution:** Added polyfill:
```javascript
global.self = global;
```

### Error 4: `document is not defined`
**Problem:** Library code references `document` which doesn't exist in Node.js.

**Solution:** Added polyfill from jsdom:
```javascript
global.document = dom.window.document;
```

### Error 5: `DOMMatrix is not defined`
**Problem:** jsdom doesn't include DOMMatrix implementation.

**Initial attempt:**
```javascript
global.DOMMatrix = dom.window.DOMMatrix;  // undefined!
```

**Solution:** Install separate polyfill:
```bash
npm install dommatrix
```
```javascript
const DOMMatrix = require("dommatrix");
global.DOMMatrix = DOMMatrix;
```

### Error 6: `DOMMatrix is not a constructor`
**Problem:** jsdom's DOMMatrix is not a proper constructor.

**Solution:** Same as Error 5 - use the `dommatrix` npm package instead.

## Future-Proofing Recommendations

### 1. Replace NODE_OPTIONS=--openssl-legacy-provider
**Current Issue:** Using legacy OpenSSL algorithms is a temporary fix that may not work in future Node.js versions.

**Long-term Solution:**
Upgrade Webpack to v5.89.0+ which uses modern hash algorithms:
```bash
npm install --save-dev webpack@latest
```

This removes the need for the `--openssl-legacy-provider` flag entirely.

### 2. Pin jsdom Major Version
**Risk:** Major version updates may change DOM API compatibility.

**Recommendation:**
```json
"jsdom": "^28.0.0"  // Current - allows 28.x.x updates
```
This is already safe. The `^` ensures only minor/patch updates within v28.

### 3. Consider canvas for Future SVG Features
**Potential Issue:** If the library adds features requiring Canvas APIs (image rendering, filters), jsdom alone won't be enough.

**Future Solution:**
```bash
npm install canvas
```
```javascript
const { Canvas } = require('canvas');
global.HTMLCanvasElement = Canvas;
```

### 4. Use ES Modules Instead of UMD
**Current:** CLI uses CommonJS (`require()`) with UMD bundle.

**Future-proof approach:**
Create a separate ESM build or use dynamic import:
```javascript
// In package.json
"type": "module"

// In CLI
import svgToEx from '../dist/esm-bundle.js';
```

### 5. Add Dependency Version Constraints
**Recommendation:** Lock critical dependencies:
```json
{
  "engines": {
    "node": ">=18.0.0"
  },
  "dependencies": {
    "jsdom": "^28.0.0",
    "commander": "^14.0.0",
    "dommatrix": "^0.1.1"
  }
}
```

### 6. Alternative: Use Happy-DOM
**Why:** happy-dom is faster and more actively maintained than jsdom.

**Migration:**
```bash
npm uninstall jsdom
npm install happy-dom
```
```javascript
const { Window } = require('happy-dom');
const window = new Window();
global.DOMParser = window.DOMParser;
global.document = window.document;
global.DOMMatrix = window.DOMMatrix;  // Included!
```

**Benefits:**
- No need for separate DOMMatrix polyfill
- ~10x faster than jsdom
- Better maintained

### 7. Testing Strategy
Add automated tests for CLI:
```json
{
  "scripts": {
    "test:cli": "node test/cli-test.js"
  }
}
```

Test cases should cover:
- Simple SVG conversion
- Complex SVG with transforms
- Error handling (missing files, invalid SVG)
- Stdin/stdout piping
- All CLI flags

## Compatibility Matrix

| Component | Current Version | Min Node.js | Notes |
|-----------|----------------|-------------|-------|
| jsdom | 28.0.0 | 18.0.0 | Requires ES2022 features |
| commander | 14.0.3 | 18.0.0 | Uses ES modules |
| dommatrix | 0.1.1 | 0.10.0 | Very stable |
| webpack | 5.52.0 | 10.13.0 | Needs update for Node.js v25+ |

## Migration Path for Node.js v26+

When Node.js v26 is released:

1. **Test current setup**
   ```bash
   nvm install 26
   nvm use 26
   npm run build
   ```

2. **If build fails**, update Webpack first:
   ```bash
   npm install --save-dev webpack@latest webpack-cli@latest
   ```

3. **Remove legacy OpenSSL flag** from package.json:
   ```json
   "build": "npm run clean && webpack --config webpack.config.js"
   ```

4. **Test CLI** with various SVG files:
   ```bash
   svg-to-excalidraw test.svg -p
   ```

5. **Update engines field**:
   ```json
   "engines": {
     "node": ">=18.0.0 <=26.x.x"
   }
   ```

## Summary

The CLI implementation required:
- 3 npm packages (jsdom, commander, dommatrix)
- Global polyfills for 7 browser APIs
- 1 build system workaround (OpenSSL legacy provider)
- 1 new executable script

Main compatibility issue was Node.js v25 + Webpack 5.52.0 hash algorithm incompatibility. This is easily fixed by upgrading Webpack to 5.89.0+.

The implementation is robust but should consider migrating to happy-dom and updating Webpack for long-term maintainability.
