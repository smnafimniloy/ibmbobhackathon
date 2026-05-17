# 🔍 Code Debugging Assistant - Enhanced Edition

A comprehensive, AI-powered debugging assistant with code execution, history tracking, and VS Code integration.

## 🌟 New Features

### 1. **AI Integration** 🤖
- **OpenAI GPT-4** - State-of-the-art error analysis
- **Anthropic Claude** - Advanced reasoning for complex bugs
- **Rule-Based Fallback** - Works offline without API keys

### 2. **Code Sandbox Execution** 🧪
- **Test Fixes** - Execute code before and after fixes
- **JavaScript Support** - Run JS code in isolated sandbox
- **Python Support** - WebAssembly-based Python execution (Pyodide)
- **Performance Metrics** - Compare execution times
- **Safety Validation** - Prevents dangerous code execution

### 3. **Error History Tracking** 📚
- **Persistent Storage** - LocalStorage-based history
- **Search & Filter** - Find past analyses by language, date, or error type
- **Statistics** - Track common errors and patterns
- **Export/Import** - JSON and CSV export formats
- **Smart Tags** - Automatic error categorization

### 4. **VS Code Extension** 💻
- **Native Integration** - Analyze errors directly in VS Code
- **Context Menu** - Right-click to analyze selected code
- **Auto-Detection** - Optional terminal error monitoring
- **History Panel** - Browse past analyses in sidebar
- **Inline Hints** - Visual error indicators

## 📁 Project Structure

```
debug-assistant/
├── index.html              # Basic version
├── index-enhanced.html     # Enhanced version with all features
├── styles.css              # Shared styling
├── debugger.js            # Core rule-based engine
├── ai-service.js          # AI integration (OpenAI/Anthropic)
├── sandbox.js             # Code execution sandbox
├── history.js             # History tracking service
├── app.js                 # Basic app logic
├── app-enhanced.js        # Enhanced app with all features
├── README.md              # Basic documentation
├── README-ENHANCED.md     # This file
└── vscode-extension/      # VS Code extension
    ├── package.json       # Extension manifest
    ├── extension.js       # Extension code
    └── README.md          # Extension docs
```

## 🚀 Quick Start

### Basic Version
```bash
# Open in browser
open index.html
```

### Enhanced Version
```bash
# Open enhanced version with all features
open index-enhanced.html
```

### VS Code Extension
```bash
cd vscode-extension
npm install
npm run package
# Install the generated .vsix file in VS Code
```

## 🔧 Configuration

### AI Providers

#### OpenAI Setup
1. Get API key from https://platform.openai.com/api-keys
2. Click "Configure API Key" button
3. Select "openai" and enter your key
4. Key is stored securely in localStorage

#### Anthropic Setup
1. Get API key from https://console.anthropic.com/
2. Click "Configure API Key" button
3. Select "anthropic" and enter your key
4. Key is stored securely in localStorage

### Analysis Methods

| Method | Pros | Cons | Cost |
|--------|------|------|------|
| **Rule-Based** | Fast, offline, free | Limited patterns | Free |
| **OpenAI GPT-4** | Excellent accuracy | Requires API key | ~$0.01-0.03/analysis |
| **Anthropic Claude** | Best reasoning | Requires API key | ~$0.01-0.03/analysis |

## 📖 Usage Guide

### 1. Basic Error Analysis

```
1. Paste error message in "Error Log" field
2. Paste problematic code in "Your Code" field
3. Select programming language
4. Choose analysis method
5. Click "Analyze & Debug"
```

### 2. Testing Fixes

```
1. After analysis, click "Test Fix" button
2. System executes both original and fixed code
3. Compare results side-by-side
4. See performance improvements
```

### 3. Using History

```
1. Click "View History" to see past analyses
2. Search by language, error type, or keywords
3. Click any entry to view full analysis
4. Export history as JSON or CSV
```

### 4. VS Code Integration

```
1. Install extension from .vsix file
2. Open file with error
3. Cmd/Ctrl+Shift+P → "Debug Assistant: Analyze Error"
4. Paste error message
5. View analysis in side panel
```

## 🎯 Supported Languages

### Full Support (with sandbox execution)
- ✅ JavaScript
- ✅ TypeScript
- ✅ Python (via Pyodide)

### Analysis Only
- ✅ Java
- ✅ C# / .NET
- ✅ PHP
- ✅ Ruby
- ✅ Go
- ✅ Rust
- ✅ And more...

## 🔒 Security & Privacy

### Data Storage
- API keys stored in localStorage (browser-only)
- History stored locally (never sent to servers)
- No telemetry or tracking

### Code Execution
- Sandboxed environment (no file system access)
- Timeout protection (5 seconds max)
- Dangerous pattern detection
- No network access from executed code

### API Usage
- Only chosen provider receives data
- No data shared between providers
- API keys never logged or transmitted elsewhere

## 📊 Features Comparison

| Feature | Basic | Enhanced | VS Code |
|---------|-------|----------|---------|
| Rule-based analysis | ✅ | ✅ | ✅ |
| AI analysis | ❌ | ✅ | ✅ |
| Code execution | ❌ | ✅ | ❌ |
| History tracking | ❌ | ✅ | ✅ |
| Export history | ❌ | ✅ | ✅ |
| Example errors | ✅ | ✅ | ❌ |
| Offline mode | ✅ | ✅ | ✅ |
| IDE integration | ❌ | ❌ | ✅ |

## 🧪 Code Sandbox Details

### JavaScript Execution
- Runs in isolated Function context
- No access to DOM or global objects
- Custom console implementation
- Automatic timeout protection

### Python Execution
- Uses Pyodide (WebAssembly Python)
- First run downloads ~6MB runtime
- Subsequent runs are instant
- Limited to pure Python (no C extensions)

### Safety Features
- Blocks eval(), Function(), import os, etc.
- No file system access
- No network requests
- Memory limits enforced

## 📈 History Statistics

The history service tracks:
- Total analyses performed
- Errors by language
- Errors by type
- Analysis method usage
- Common error patterns
- Daily/weekly trends

Access via: `historyService.getStatistics()`

## 🎨 Customization

### Adding Custom Error Patterns

Edit `debugger.js`:

```javascript
{
    pattern: /YourErrorPattern/i,
    analyze: (error, code, match) => ({
        rootCause: "Explanation",
        faultyPattern: /pattern/g,
        suggestion: "How to fix",
        fix: (line) => fixedLine
    })
}
```

### Custom Styling

Edit CSS variables in `styles.css`:

```css
:root {
    --primary-color: #2563eb;
    --bg-color: #0f172a;
    /* ... */
}
```

## 🔌 API Reference

### DebugAssistant
```javascript
const assistant = new DebugAssistant();
const analysis = assistant.analyzeError(errorLog, code, language);
const formatted = assistant.formatResult(analysis, language);
```

### AIService
```javascript
const ai = new AIService();
ai.setProvider('openai'); // or 'anthropic'
ai.saveApiKey('openai', 'sk-...');
const result = await ai.analyzeWithAI(errorLog, code, language);
```

### CodeSandbox
```javascript
const sandbox = new CodeSandbox();
const result = await sandbox.executeCode(code, 'javascript');
const comparison = await sandbox.testFix(original, fixed, 'javascript');
```

### HistoryService
```javascript
const history = new HistoryService();
history.addEntry(errorLog, code, language, analysis);
const recent = history.getRecentEntries(10);
const stats = history.getStatistics();
```

## 🐛 Troubleshooting

### AI Analysis Not Working
- Verify API key is configured
- Check internet connection
- Try rule-based mode as fallback
- Check browser console for errors

### Code Execution Fails
- Ensure code is valid syntax
- Check for dangerous patterns
- Try simpler code first
- For Python, wait for Pyodide to load

### History Not Saving
- Check localStorage is enabled
- Clear browser cache if corrupted
- Export history before clearing

### VS Code Extension Issues
- Reload VS Code window (Ctrl+R)
- Check extension is activated
- Verify API keys in settings
- Check Output panel for errors

## 📚 Examples

### Example 1: Null Reference
```javascript
// Error
TypeError: Cannot read property 'length' of undefined

// Code
function process(arr) {
    return arr.length > 0;
}

// Fix
function process(arr) {
    return arr?.length > 0;
}
```

### Example 2: Type Error
```python
# Error
TypeError: unsupported operand type(s) for +: 'int' and 'str'

# Code
total = age + name

# Fix
total = age + int(name)  # or str(age) + name
```

## 🤝 Contributing

Contributions welcome! Areas for improvement:
- More error patterns
- Additional language support
- Better AI prompts
- UI/UX enhancements
- Performance optimizations

## 📄 License

MIT License - Free for personal and commercial use

## 🙏 Credits

- Built with vanilla JavaScript (no frameworks)
- AI powered by OpenAI and Anthropic
- Python execution via Pyodide
- Icons from Unicode emoji

## 📞 Support

- GitHub Issues for bugs
- Discussions for questions
- Pull requests for contributions

---

**Version:** 2.0.0 (Enhanced)  
**Last Updated:** 2026-05-17  
**Status:** Production Ready ✅

**Happy Debugging! 🚀**
