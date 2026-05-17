const vscode = require('vscode');
const path = require('path');

// Import core services (we'll bundle these)
const DebugAssistant = require('../debugger.js');
const AIService = require('../ai-service.js');
const HistoryService = require('../history.js');

let debugPanel;
let historyService;
let aiService;
let debugAssistant;

function activate(context) {
    console.log('Debug Assistant extension is now active');

    // Initialize services
    historyService = new HistoryService();
    aiService = new AIService();
    debugAssistant = new DebugAssistant();

    // Register commands
    context.subscriptions.push(
        vscode.commands.registerCommand('debug-assistant.analyze', analyzeError),
        vscode.commands.registerCommand('debug-assistant.openPanel', openPanel),
        vscode.commands.registerCommand('debug-assistant.analyzeSelection', analyzeSelection),
        vscode.commands.registerCommand('debug-assistant.showHistory', showHistory),
        vscode.commands.registerCommand('debug-assistant.configure', configure)
    );

    // Register webview provider
    const provider = new DebugAssistantViewProvider(context.extensionUri);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider('debugAssistantView', provider)
    );

    // Listen to terminal output for auto-analysis
    const config = vscode.workspace.getConfiguration('debugAssistant');
    if (config.get('autoAnalyze')) {
        setupTerminalListener(context);
    }

    // Listen to diagnostic changes
    vscode.languages.onDidChangeDiagnostics(event => {
        if (config.get('showInlineHints')) {
            handleDiagnosticChanges(event);
        }
    });
}

async function analyzeError() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showErrorMessage('No active editor found');
        return;
    }

    // Get error from terminal or prompt user
    const errorLog = await vscode.window.showInputBox({
        prompt: 'Paste the error message or stack trace',
        placeHolder: 'TypeError: Cannot read property...',
        ignoreFocusOut: true
    });

    if (!errorLog) return;

    const code = editor.document.getText();
    const language = editor.document.languageId;

    await performAnalysis(errorLog, code, language);
}

async function analyzeSelection() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const selection = editor.selection;
    const selectedText = editor.document.getText(selection);

    if (!selectedText) {
        vscode.window.showWarningMessage('No code selected');
        return;
    }

    const errorLog = await vscode.window.showInputBox({
        prompt: 'Paste the error message',
        placeHolder: 'Error message...',
        ignoreFocusOut: true
    });

    if (!errorLog) return;

    const language = editor.document.languageId;
    await performAnalysis(errorLog, selectedText, language);
}

async function performAnalysis(errorLog, code, language) {
    const config = vscode.workspace.getConfiguration('debugAssistant');
    const provider = config.get('provider');

    try {
        vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: 'Analyzing error...',
            cancellable: false
        }, async (progress) => {
            let result;

            if (provider === 'rule-based') {
                const analysis = debugAssistant.analyzeError(errorLog, code, language);
                result = debugAssistant.formatResult(analysis, language);
            } else {
                // Use AI service
                aiService.setProvider(provider);
                result = await aiService.analyzeWithAI(errorLog, code, language);
            }

            // Save to history
            historyService.addEntry(errorLog, code, language, result, provider);

            // Show result
            showAnalysisResult(result, language);
        });
    } catch (error) {
        vscode.window.showErrorMessage(`Analysis failed: ${error.message}`);
    }
}

function showAnalysisResult(markdown, language) {
    if (!debugPanel) {
        debugPanel = vscode.window.createWebviewPanel(
            'debugAssistant',
            'Debug Analysis',
            vscode.ViewColumn.Beside,
            {
                enableScripts: true,
                retainContextWhenHidden: true
            }
        );

        debugPanel.onDidDispose(() => {
            debugPanel = undefined;
        });
    }

    debugPanel.webview.html = getWebviewContent(markdown, language);
    debugPanel.reveal();
}

function getWebviewContent(markdown, language) {
    // Convert markdown to HTML (simplified)
    let html = markdown
        .replace(/### (.*?)$/gm, '<h3>$1</h3>')
        .replace(/## (.*?)$/gm, '<h2>$1</h2>')
        .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code class="language-$1">$2</code></pre>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    return `<!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
            body {
                font-family: var(--vscode-font-family);
                color: var(--vscode-foreground);
                background: var(--vscode-editor-background);
                padding: 20px;
                line-height: 1.6;
            }
            h2, h3 {
                color: var(--vscode-textLink-foreground);
                margin-top: 20px;
            }
            code {
                background: var(--vscode-textCodeBlock-background);
                padding: 2px 6px;
                border-radius: 3px;
                font-family: var(--vscode-editor-font-family);
            }
            pre {
                background: var(--vscode-textCodeBlock-background);
                padding: 15px;
                border-radius: 5px;
                overflow-x: auto;
            }
            pre code {
                background: none;
                padding: 0;
            }
            .copy-btn {
                float: right;
                padding: 5px 10px;
                background: var(--vscode-button-background);
                color: var(--vscode-button-foreground);
                border: none;
                border-radius: 3px;
                cursor: pointer;
            }
            .copy-btn:hover {
                background: var(--vscode-button-hoverBackground);
            }
        </style>
    </head>
    <body>
        <button class="copy-btn" onclick="copyToClipboard()">Copy Analysis</button>
        <div id="content">${html}</div>
        <script>
            function copyToClipboard() {
                const text = document.getElementById('content').innerText;
                navigator.clipboard.writeText(text);
            }
        </script>
    </body>
    </html>`;
}

async function showHistory() {
    const entries = historyService.getRecentEntries(20);
    
    if (entries.length === 0) {
        vscode.window.showInformationMessage('No history available');
        return;
    }

    const items = entries.map(entry => ({
        label: `${entry.language} - ${historyService.formatTimestamp(entry.timestamp)}`,
        description: entry.errorLog.substring(0, 100),
        detail: entry.tags.join(', '),
        entry: entry
    }));

    const selected = await vscode.window.showQuickPick(items, {
        placeHolder: 'Select a history entry to view'
    });

    if (selected) {
        showAnalysisResult(selected.entry.analysis, selected.entry.language);
    }
}

async function configure() {
    const config = vscode.workspace.getConfiguration('debugAssistant');
    
    const provider = await vscode.window.showQuickPick(
        ['rule-based', 'openai', 'anthropic'],
        {
            placeHolder: 'Select analysis provider',
            canPickMany: false
        }
    );

    if (!provider) return;

    await config.update('provider', provider, vscode.ConfigurationTarget.Global);

    if (provider !== 'rule-based') {
        const apiKey = await vscode.window.showInputBox({
            prompt: `Enter your ${provider === 'openai' ? 'OpenAI' : 'Anthropic'} API key`,
            password: true,
            ignoreFocusOut: true
        });

        if (apiKey) {
            const configKey = `${provider}.apiKey`;
            await config.update(configKey, apiKey, vscode.ConfigurationTarget.Global);
            vscode.window.showInformationMessage(`${provider} API key configured successfully`);
        }
    }
}

function openPanel() {
    const panel = vscode.window.createWebviewPanel(
        'debugAssistantPanel',
        'Debug Assistant',
        vscode.ViewColumn.One,
        {
            enableScripts: true,
            retainContextWhenHidden: true
        }
    );

    // Load the web interface
    panel.webview.html = getFullWebviewContent();
}

function getFullWebviewContent() {
    // This would load the full web interface
    return `<!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Debug Assistant</title>
    </head>
    <body>
        <h1>Debug Assistant Panel</h1>
        <p>Full interface coming soon...</p>
    </body>
    </html>`;
}

function setupTerminalListener(context) {
    // Monitor terminal output for errors
    vscode.window.onDidWriteTerminalData(event => {
        const text = event.data;
        
        // Check for common error patterns
        const errorPatterns = [
            /Error:/i,
            /Exception:/i,
            /TypeError:/i,
            /SyntaxError:/i,
            /ReferenceError:/i
        ];

        for (const pattern of errorPatterns) {
            if (pattern.test(text)) {
                vscode.window.showInformationMessage(
                    'Error detected in terminal. Analyze it?',
                    'Yes', 'No'
                ).then(selection => {
                    if (selection === 'Yes') {
                        // Extract error and analyze
                        analyzeTerminalError(text);
                    }
                });
                break;
            }
        }
    });
}

async function analyzeTerminalError(terminalOutput) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const code = editor.document.getText();
    const language = editor.document.languageId;

    await performAnalysis(terminalOutput, code, language);
}

function handleDiagnosticChanges(event) {
    // Show inline hints for errors
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const diagnostics = vscode.languages.getDiagnostics(editor.document.uri);
    
    // Filter for errors only
    const errors = diagnostics.filter(d => d.severity === vscode.DiagnosticSeverity.Error);
    
    if (errors.length > 0) {
        // Could show code lens or decorations here
    }
}

class DebugAssistantViewProvider {
    constructor(extensionUri) {
        this._extensionUri = extensionUri;
    }

    resolveWebviewView(webviewView, context, token) {
        webviewView.webview.options = {
            enableScripts: true
        };

        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        // Handle messages from webview
        webviewView.webview.onDidReceiveMessage(message => {
            switch (message.command) {
                case 'analyze':
                    performAnalysis(message.errorLog, message.code, message.language);
                    break;
            }
        });
    }

    _getHtmlForWebview(webview) {
        return `<!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body {
                    padding: 10px;
                    font-family: var(--vscode-font-family);
                }
                textarea {
                    width: 100%;
                    margin: 10px 0;
                    padding: 8px;
                    background: var(--vscode-input-background);
                    color: var(--vscode-input-foreground);
                    border: 1px solid var(--vscode-input-border);
                }
                button {
                    width: 100%;
                    padding: 10px;
                    background: var(--vscode-button-background);
                    color: var(--vscode-button-foreground);
                    border: none;
                    cursor: pointer;
                }
            </style>
        </head>
        <body>
            <h3>Quick Analysis</h3>
            <textarea id="errorLog" rows="4" placeholder="Paste error message..."></textarea>
            <button onclick="analyze()">Analyze Current File</button>
            <script>
                const vscode = acquireVsCodeApi();
                function analyze() {
                    const errorLog = document.getElementById('errorLog').value;
                    vscode.postMessage({
                        command: 'analyze',
                        errorLog: errorLog
                    });
                }
            </script>
        </body>
        </html>`;
    }
}

function deactivate() {
    if (debugPanel) {
        debugPanel.dispose();
    }
}

module.exports = {
    activate,
    deactivate
};
