# Debug Assistant - VS Code Extension

AI-powered debugging assistant that analyzes errors and provides intelligent fixes directly in VS Code.

## Features

- 🔍 **Instant Error Analysis** - Analyze errors with one click
- 🤖 **AI-Powered** - Support for OpenAI GPT-4 and Anthropic Claude
- 📝 **Rule-Based Fallback** - Works without API keys using pattern matching
- 📊 **Error History** - Track and review past analyses
- 🎯 **Context-Aware** - Analyzes code in the context of your project
- ⚡ **Quick Actions** - Right-click menu integration
- 🔔 **Auto-Detection** - Optional automatic error detection in terminal

## Installation

### From VSIX
1. Download the `.vsix` file
2. Open VS Code
3. Go to Extensions (Ctrl+Shift+X)
4. Click "..." menu → "Install from VSIX"
5. Select the downloaded file

### From Marketplace
Search for "Debug Assistant" in the VS Code marketplace and click Install.

## Usage

### Analyze Current File
1. Open a file with an error
2. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
3. Type "Debug Assistant: Analyze Error"
4. Paste your error message
5. Get instant analysis and fixes

### Analyze Selected Code
1. Select the problematic code
2. Right-click → "Debug Assistant: Analyze Selected Code"
3. Paste the error message
4. Review the analysis

### View History
- Command: "Debug Assistant: Show History"
- Browse previous analyses
- Click to view full details

## Configuration

### Set Analysis Provider
1. Open Command Palette (`Ctrl+Shift+P`)
2. Run "Debug Assistant: Configure API Keys"
3. Choose provider:
   - **rule-based** - No API key needed (default)
   - **openai** - Requires OpenAI API key
   - **anthropic** - Requires Anthropic API key

### Settings

Access via File → Preferences → Settings → Debug Assistant

```json
{
  "debugAssistant.provider": "rule-based",
  "debugAssistant.autoAnalyze": false,
  "debugAssistant.showInlineHints": true
}
```

#### Available Settings

- `debugAssistant.provider` - Analysis provider (rule-based, openai, anthropic)
- `debugAssistant.openai.apiKey` - OpenAI API key
- `debugAssistant.anthropic.apiKey` - Anthropic API key
- `debugAssistant.autoAnalyze` - Auto-analyze terminal errors
- `debugAssistant.showInlineHints` - Show inline error hints

## Commands

| Command | Description | Shortcut |
|---------|-------------|----------|
| `debug-assistant.analyze` | Analyze error in current file | - |
| `debug-assistant.analyzeSelection` | Analyze selected code | Right-click menu |
| `debug-assistant.showHistory` | View analysis history | - |
| `debug-assistant.configure` | Configure API keys | - |
| `debug-assistant.openPanel` | Open full panel | - |

## Supported Languages

- JavaScript / TypeScript
- Python
- Java
- C# / .NET
- PHP
- Ruby
- Go
- Rust
- And more...

## API Keys

### OpenAI
1. Get API key from https://platform.openai.com/api-keys
2. Run "Debug Assistant: Configure API Keys"
3. Select "openai" and enter your key

### Anthropic
1. Get API key from https://console.anthropic.com/
2. Run "Debug Assistant: Configure API Keys"
3. Select "anthropic" and enter your key

**Note:** API keys are stored securely in VS Code settings.

## Privacy

- API keys are stored locally in VS Code settings
- Error history is stored locally
- No data is sent to third parties except chosen AI providers
- Rule-based mode works completely offline

## Troubleshooting

### Extension Not Working
1. Reload VS Code window (Ctrl+R)
2. Check Output panel for errors
3. Verify API key if using AI providers

### API Errors
- Check API key is valid
- Verify internet connection
- Check API provider status
- Try rule-based mode as fallback

### No Analysis Results
- Ensure error message is provided
- Check file language is supported
- Try with example errors first

## Development

### Build from Source
```bash
npm install
npm run package
```

### Run in Development
```bash
# Open in VS Code
code .

# Press F5 to launch Extension Development Host
```

## Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - See LICENSE file for details

## Support

- Report issues on GitHub
- Check documentation at project website
- Join community discussions

## Changelog

### 1.0.0
- Initial release
- Rule-based error analysis
- AI integration (OpenAI, Anthropic)
- Error history tracking
- VS Code integration

---

**Happy Debugging! 🐛→✨**
