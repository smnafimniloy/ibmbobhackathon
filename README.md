# 🔍 Debug Assistant - AI-Powered Code Debugging System

A comprehensive, extensible debugging assistant that combines AI analysis, custom patterns, plugins, and adaptive learning to help developers understand and fix code errors faster.

## ✨ Key Features

### 🤖 **Multi-Provider Analysis**
- **Rule-Based Engine** - Fast, offline pattern matching (no API needed)
- **OpenAI GPT-4** - Advanced AI-powered error analysis
- **Anthropic Claude** - Alternative AI with strong reasoning

### 📋 **Dynamic Pattern Management**
- Create custom error patterns without editing code
- Import/export patterns (JSON/YAML)
- Community pattern sharing
- Pattern validation and testing
- Usage tracking and statistics

### 🔌 **Plugin System**
- Extend functionality with custom analyzers, validators, transformers
- Load plugins from URL or file
- Built-in plugins: Security Analyzer, Performance Analyzer, Best Practices Checker
- Enable/disable plugins dynamically

### 🧠 **Adaptive Learning**
- Learns from user feedback
- Suggests fixes based on past successes
- Tracks common mistakes
- Generates personalized recommendations
- Pattern recognition and adaptation

### 🧪 **Code Sandbox**
- Safe JavaScript execution in isolated environment
- Python support via Pyodide (WebAssembly)
- Test fixes with before/after comparison
- Performance metrics

### 📚 **History Tracking**
- LocalStorage persistence (50+ entries)
- Search & filter by language/date/tags
- Export to JSON/CSV
- Statistics & analytics

## 🚀 Quick Start

### Local Development
```bash
# Clone repository
git clone https://github.com/yourusername/debug-assistant.git
cd debug-assistant

# Open in browser
npm start
# or simply open index.html in your browser
```

### Deploy to Web
See [RELEASE-GUIDE.md](RELEASE-GUIDE.md) for detailed deployment instructions.

**Quick Deploy Options:**
- **GitHub Pages** - Free, automatic updates
- **Netlify** - `netlify deploy --prod`
- **Vercel** - `vercel --prod`
- **Cloudflare Pages** - Connect GitHub repo

## 📖 Usage

### 1. Basic Analysis
1. Open the application in your browser
2. Paste error message in "Error Log" field
3. Paste problematic code in "Your Code" field
4. Select programming language
5. Choose analysis method (Rule-based/OpenAI/Anthropic)
6. Click "Analyze & Debug"

### 2. Custom Patterns (Patterns Tab)
1. Click "Add Custom Pattern"
2. Define pattern name, regex, and explanations
3. Save and use immediately
4. No code changes needed!

### 3. Install Plugins (Plugins Tab)
1. Browse example plugins
2. Install Security Analyzer, Performance Analyzer, or Best Practices Checker
3. Enable/disable as needed
4. Plugins extend analysis capabilities automatically

### 4. Learning Insights (Learning Tab)
1. View statistics and recommendations
2. System learns from your feedback
3. Export/import learning data
4. Track your debugging patterns

### 5. Settings
- Configure API keys for AI providers
- Adjust history retention
- Enable/disable auto-learning
- Toggle plugin system

## 🎯 Supported Languages

- JavaScript / TypeScript
- Python
- Java
- C# / .NET
- PHP
- Ruby
- Go
- Rust
- And more...

## 🔧 Configuration

### API Keys (Optional - for AI Analysis)

1. Click "Configure API" button in the interface
2. Select provider:
   - **OpenAI**: Get key from https://platform.openai.com/api-keys
   - **Anthropic**: Get key from https://console.anthropic.com/
3. Enter API key (stored securely in browser localStorage)

**Note:** Rule-based analysis works without any API keys!

## 📁 Project Structure

```
debug-assistant/
├── index.html              # Main interface (5-tab UI)
├── styles.css              # Styling
├── app.js                  # Main controller
├── debugger.js            # Rule-based engine
├── ai-service.js          # AI integration
├── sandbox.js             # Code execution
├── history.js             # History tracking
├── pattern-manager.js     # Dynamic patterns
├── plugin-system.js       # Plugin architecture
├── learning-system.js     # Adaptive learning
├── README.md              # This file
├── RELEASE-GUIDE.md       # Deployment guide
├── package.json           # npm configuration
└── .gitignore             # Git ignore rules
```

## 🔒 Security & Privacy

- **API keys** stored locally in browser (never transmitted to our servers)
- **Code execution** in sandboxed environment with timeout protection
- **No telemetry** - all data stays local
- **Offline capable** - rule-based mode works without internet
- **No backend** - pure client-side application

## 🔌 Extensibility Examples

### Create Custom Pattern
```javascript
// In Patterns tab, add:
{
  name: "React Hook Dependency",
  pattern: /React Hook .* has a missing dependency/i,
  rootCause: "useEffect/useCallback is missing a dependency",
  suggestion: "Add the missing variable to the dependency array"
}
```

### Create Plugin
```javascript
// Example plugin structure
const myPlugin = {
  name: "My Custom Analyzer",
  version: "1.0.0",
  description: "Analyzes specific patterns",
  analyzers: [
    async (errorLog, code, language) => {
      // Your analysis logic
      if (code.includes('TODO')) {
        return { warnings: ['Found TODO comments'] };
      }
      return null;
    }
  ]
};
```

## 📊 Features Comparison

| Feature | Capability |
|---------|-----------|
| Error Analysis | Rule-based + AI (OpenAI/Anthropic) |
| Custom Patterns | ✅ Add via UI, no code changes |
| Plugins | ✅ Install from file/URL |
| Learning | ✅ Adapts to your patterns |
| Code Execution | ✅ JS + Python (WebAssembly) |
| History | ✅ 50+ entries, search, export |
| Offline Mode | ✅ Rule-based works offline |
| Multi-Language | ✅ 10+ languages supported |

## 🌐 Browser Support

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Opera (latest)

## 🤝 Contributing

Contributions welcome!

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

MIT License - Free for personal and commercial use

## 🙏 Acknowledgments

- AI powered by OpenAI and Anthropic
- Python execution via Pyodide (WebAssembly)
- Built with vanilla JavaScript (no frameworks)
- Icons from Unicode emoji

## 📞 Support

- **Issues**: Report bugs on GitHub Issues
- **Discussions**: Ask questions in GitHub Discussions
- **Pull Requests**: Contribute improvements

## 🎯 Roadmap

- [ ] More AI providers (Google Gemini, local LLMs)
- [ ] Browser extension (Chrome, Firefox)
- [ ] Mobile app version
- [ ] Team collaboration features
- [ ] Integration with GitHub Issues
- [ ] Multi-file analysis
- [ ] CI/CD integration

---

**Version:** 2.0.0  
**Status:** Production Ready ✅  
**Live Demo:** [Your deployed URL here]

**Happy Debugging! 🚀**
