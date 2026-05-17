// Enhanced Main application logic with AI, Sandbox, and History
document.addEventListener('DOMContentLoaded', () => {
    const debugAssistant = new DebugAssistant();
    const aiService = new AIService();
    const codeSandbox = new CodeSandbox();
    const historyService = new HistoryService();
    
    // DOM Elements
    const errorLogInput = document.getElementById('errorLog');
    const codeInput = document.getElementById('codeInput');
    const languageSelect = document.getElementById('language');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const resultSection = document.getElementById('resultSection');
    const resultContent = document.getElementById('resultContent');
    const copyBtn = document.getElementById('copyBtn');
    const exampleBtns = document.querySelectorAll('.example-btn');
    
    // New elements for enhanced features
    const analysisMethodSelect = document.getElementById('analysisMethod');
    const apiKeyBtn = document.getElementById('apiKeyBtn');
    const testFixBtn = document.getElementById('testFixBtn');
    const historyBtn = document.getElementById('historyBtn');
    const exportHistoryBtn = document.getElementById('exportHistoryBtn');

    // State
    let currentAnalysis = null;
    let currentCode = null;
    let currentLanguage = null;

    // Example error cases
    const examples = {
        'null-reference': {
            language: 'javascript',
            error: `TypeError: Cannot read property 'length' of undefined
    at processArray (app.js:15:20)
    at main (app.js:25:5)`,
            code: `function processArray(arr) {
    // Check if array has items
    if (arr.length > 0) {
        return arr.map(item => item * 2);
    }
    return [];
}

function main() {
    let data;
    // data is undefined here
    const result = processArray(data);
    console.log(result);
}`
        },
        'undefined-variable': {
            language: 'javascript',
            error: `ReferenceError: userName is not defined
    at greetUser (app.js:8:20)`,
            code: `function greetUser() {
    // userName is never declared
    console.log("Hello, " + userName);
}

greetUser();`
        },
        'syntax-error': {
            language: 'python',
            error: `SyntaxError: invalid syntax
  File "script.py", line 5
    if x > 10
             ^
SyntaxError: invalid syntax`,
            code: `def check_value(x):
    # Missing colon after if statement
    if x > 10
        print("Value is greater than 10")
    else:
        print("Value is 10 or less")

check_value(15)`
        },
        'type-error': {
            language: 'python',
            error: `TypeError: unsupported operand type(s) for +: 'int' and 'str'
  File "script.py", line 3, in calculate_total
    total = age + name`,
            code: `def calculate_total(age, name):
    # Trying to add number and string
    total = age + name
    return total

result = calculate_total(25, "John")
print(result)`
        },
        'index-error': {
            language: 'python',
            error: `IndexError: list index out of range
  File "script.py", line 4, in get_item
    return items[5]`,
            code: `def get_item(items):
    # List only has 3 items, but accessing index 5
    return items[5]

my_list = [10, 20, 30]
print(get_item(my_list))`
        },
        'async-error': {
            language: 'javascript',
            error: `UnhandledPromiseRejectionWarning: Error: Network request failed
    at fetchData (app.js:12:15)
    at processData (app.js:20:5)`,
            code: `async function fetchData(url) {
    const response = await fetch(url);
    return response.json();
}

function processData() {
    // No error handling for failed promise
    fetchData('https://api.example.com/data')
        .then(data => console.log(data));
}

processData();`
        }
    };

    // Event Listeners
    analyzeBtn.addEventListener('click', analyzeCode);
    copyBtn.addEventListener('click', copyResults);
    
    if (apiKeyBtn) {
        apiKeyBtn.addEventListener('click', configureApiKey);
    }
    
    if (testFixBtn) {
        testFixBtn.addEventListener('click', testFix);
    }
    
    if (historyBtn) {
        historyBtn.addEventListener('click', showHistory);
    }
    
    if (exportHistoryBtn) {
        exportHistoryBtn.addEventListener('click', exportHistory);
    }
    
    exampleBtns.forEach(btn => {
        btn.addEventListener('click', () => loadExample(btn.dataset.example));
    });

    // Allow Enter key in textareas (Ctrl+Enter for analyze)
    [errorLogInput, codeInput].forEach(textarea => {
        textarea.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                analyzeCode();
            }
        });
    });

    async function analyzeCode() {
        const errorLog = errorLogInput.value.trim();
        const code = codeInput.value.trim();
        const language = languageSelect.value;
        const method = analysisMethodSelect ? analysisMethodSelect.value : 'rule-based';

        // Validation
        if (!errorLog) {
            showError('Please enter an error log or error message.');
            return;
        }

        if (!code) {
            showError('Please enter the code where the error occurred.');
            return;
        }

        // Store for later use
        currentCode = code;
        currentLanguage = language;

        // Show loading state
        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = '<span class="loading"></span> Analyzing...';

        try {
            let result;

            if (method === 'rule-based') {
                // Use rule-based analysis
                await new Promise(resolve => setTimeout(resolve, 500)); // Simulate delay
                const analysis = debugAssistant.analyzeError(errorLog, code, language);
                result = debugAssistant.formatResult(analysis, language);
            } else {
                // Use AI analysis
                if (!aiService.isConfigured()) {
                    showError('Please configure your API key first.');
                    analyzeBtn.disabled = false;
                    analyzeBtn.innerHTML = '<span class="btn-icon">🔎</span> Analyze & Debug';
                    return;
                }
                
                aiService.setProvider(method);
                result = await aiService.analyzeWithAI(errorLog, code, language);
            }

            currentAnalysis = result;

            // Save to history
            historyService.addEntry(errorLog, code, language, result, method);

            // Display results
            displayResults(result);

            // Show test fix button if available
            if (testFixBtn) {
                testFixBtn.style.display = 'inline-block';
            }

        } catch (error) {
            showError(`Analysis failed: ${error.message}`);
            console.error('Analysis error:', error);
        } finally {
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = '<span class="btn-icon">🔎</span> Analyze & Debug';
        }
    }

    function displayResults(markdown) {
        const html = markdownToHtml(markdown);
        resultContent.innerHTML = html;
        resultSection.classList.remove('hidden');
        
        // Scroll to results
        resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function markdownToHtml(markdown) {
        let html = markdown;

        // Headers
        html = html.replace(/### (.*?)$/gm, '<h3>$1</h3>');
        html = html.replace(/## (.*?)$/gm, '<h2>$1</h2>');

        // Code blocks
        html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
            return `<pre><code class="language-${lang || 'text'}">${escapeHtml(code.trim())}</code></pre>`;
        });

        // Inline code
        html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

        // Bold
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

        // Paragraphs
        html = html.split('\n\n').map(para => {
            if (!para.startsWith('<h') && !para.startsWith('<pre') && !para.startsWith('<code')) {
                return `<p>${para}</p>`;
            }
            return para;
        }).join('\n');

        return html;
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function copyResults() {
        const text = resultContent.innerText;
        navigator.clipboard.writeText(text).then(() => {
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<span>✓</span> Copied!';
            copyBtn.style.background = '#10b981';
            
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
                copyBtn.style.background = '';
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy:', err);
            showError('Failed to copy to clipboard');
        });
    }

    async function configureApiKey() {
        const method = analysisMethodSelect.value;
        
        if (method === 'rule-based') {
            showNotification('Rule-based analysis does not require an API key', 'info');
            return;
        }

        const apiKey = prompt(`Enter your ${method === 'openai' ? 'OpenAI' : 'Anthropic'} API key:`);
        
        if (apiKey) {
            aiService.saveApiKey(method, apiKey);
            showNotification('API key saved successfully!', 'success');
        }
    }

    async function testFix() {
        if (!currentCode || !currentLanguage) {
            showError('No code available to test');
            return;
        }

        // Extract fixed code from analysis
        const fixedCodeMatch = currentAnalysis.match(/```\w+\n([\s\S]*?)```/);
        if (!fixedCodeMatch) {
            showError('No fix code found in analysis');
            return;
        }

        const fixedCode = fixedCodeMatch[1].trim();

        testFixBtn.disabled = true;
        testFixBtn.innerHTML = '<span class="loading"></span> Testing...';

        try {
            const result = await codeSandbox.testFix(currentCode, fixedCode, currentLanguage);

            if (result.success) {
                displayTestResults(result);
            } else {
                showError(result.error);
            }
        } catch (error) {
            showError(`Test failed: ${error.message}`);
        } finally {
            testFixBtn.disabled = false;
            testFixBtn.innerHTML = '🧪 Test Fix';
        }
    }

    function displayTestResults(result) {
        const testHtml = `
            <div class="test-results">
                <h3>🧪 Test Results</h3>
                <div class="test-comparison">
                    <div class="test-column">
                        <h4>Original Code</h4>
                        <p><strong>Success:</strong> ${result.original.success ? '✓' : '✗'}</p>
                        <p><strong>Output:</strong> <code>${result.original.output || '(none)'}</code></p>
                        <p><strong>Error:</strong> <code>${result.original.error || '(none)'}</code></p>
                        <p><strong>Time:</strong> ${result.original.executionTime}ms</p>
                    </div>
                    <div class="test-column">
                        <h4>Fixed Code</h4>
                        <p><strong>Success:</strong> ${result.fixed.success ? '✓' : '✗'}</p>
                        <p><strong>Output:</strong> <code>${result.fixed.output || '(none)'}</code></p>
                        <p><strong>Error:</strong> <code>${result.fixed.error || '(none)'}</code></p>
                        <p><strong>Time:</strong> ${result.fixed.executionTime}ms</p>
                    </div>
                </div>
                <div class="test-summary">
                    <p>✓ Error Fixed: ${result.comparison.errorFixed ? 'Yes' : 'No'}</p>
                    <p>✓ Output Changed: ${result.comparison.outputChanged ? 'Yes' : 'No'}</p>
                    <p>✓ Performance: ${result.comparison.performanceImproved ? 'Improved' : 'Same/Slower'}</p>
                </div>
            </div>
        `;

        resultContent.innerHTML += testHtml;
    }

    function showHistory() {
        const entries = historyService.getRecentEntries(10);
        
        if (entries.length === 0) {
            showNotification('No history available', 'info');
            return;
        }

        const historyHtml = `
            <div class="history-panel">
                <h3>📚 Recent Analyses</h3>
                <div class="history-list">
                    ${entries.map(entry => `
                        <div class="history-item" data-id="${entry.id}">
                            <div class="history-header">
                                <span class="history-language">${entry.language}</span>
                                <span class="history-time">${historyService.formatTimestamp(entry.timestamp)}</span>
                            </div>
                            <div class="history-error">${entry.errorLog.substring(0, 100)}...</div>
                            <div class="history-tags">${entry.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}</div>
                        </div>
                    `).join('')}
                </div>
                <button onclick="closeHistory()" class="close-history-btn">Close</button>
            </div>
        `;

        const overlay = document.createElement('div');
        overlay.className = 'history-overlay';
        overlay.innerHTML = historyHtml;
        document.body.appendChild(overlay);

        // Add click handlers
        overlay.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', () => {
                const entry = historyService.getEntry(item.dataset.id);
                if (entry) {
                    displayResults(entry.analysis);
                    overlay.remove();
                }
            });
        });

        window.closeHistory = () => overlay.remove();
    }

    function exportHistory() {
        const format = prompt('Export format (json/csv):', 'json');
        if (!format) return;

        const data = historyService.exportHistory(format);
        const blob = new Blob([data], { type: format === 'json' ? 'application/json' : 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `debug-history-${Date.now()}.${format}`;
        a.click();
        URL.revokeObjectURL(url);

        showNotification('History exported successfully!', 'success');
    }

    function loadExample(exampleKey) {
        const example = examples[exampleKey];
        if (example) {
            errorLogInput.value = example.error;
            codeInput.value = example.code;
            languageSelect.value = example.language;
            
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            [errorLogInput, codeInput].forEach(input => {
                input.style.borderColor = '#3b82f6';
                setTimeout(() => {
                    input.style.borderColor = '';
                }, 1000);
            });
        }
    }

    function showError(message) {
        showNotification(message, 'error');
    }

    function showNotification(message, type = 'info') {
        const colors = {
            error: '#ef4444',
            success: '#10b981',
            info: '#3b82f6',
            warning: '#f59e0b'
        };

        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type]};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 1000;
            animation: slideIn 0.3s ease;
            max-width: 400px;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Initialize
    console.log('%c🔍 Debug Assistant Enhanced Loaded', 'color: #3b82f6; font-size: 16px; font-weight: bold;');
    console.log('%cFeatures: AI Analysis, Code Sandbox, History Tracking', 'color: #94a3b8; font-size: 12px;');
    console.log('%cKeyboard Shortcut: Ctrl+Enter to analyze', 'color: #94a3b8; font-size: 12px;');
});
