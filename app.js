// Main application logic
document.addEventListener('DOMContentLoaded', () => {
    const debugAssistant = new DebugAssistant();
    
    // DOM Elements
    const errorLogInput = document.getElementById('errorLog');
    const codeInput = document.getElementById('codeInput');
    const languageSelect = document.getElementById('language');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const resultSection = document.getElementById('resultSection');
    const resultContent = document.getElementById('resultContent');
    const copyBtn = document.getElementById('copyBtn');
    const exampleBtns = document.querySelectorAll('.example-btn');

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
    
    exampleBtns.forEach(btn => {
        btn.addEventListener('click', () => loadExample(btn.dataset.example));
    });

    // Allow Enter key in textareas (Shift+Enter for new line)
    [errorLogInput, codeInput].forEach(textarea => {
        textarea.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                analyzeCode();
            }
        });
    });

    function analyzeCode() {
        const errorLog = errorLogInput.value.trim();
        const code = codeInput.value.trim();
        const language = languageSelect.value;

        // Validation
        if (!errorLog) {
            showError('Please enter an error log or error message.');
            return;
        }

        if (!code) {
            showError('Please enter the code where the error occurred.');
            return;
        }

        // Show loading state
        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = '<span class="loading"></span> Analyzing...';

        // Simulate processing delay for better UX
        setTimeout(() => {
            try {
                const analysis = debugAssistant.analyzeError(errorLog, code, language);
                const formattedResult = debugAssistant.formatResult(analysis, language);
                displayResults(formattedResult);
            } catch (error) {
                showError('An error occurred during analysis. Please check your inputs and try again.');
                console.error('Analysis error:', error);
            } finally {
                analyzeBtn.disabled = false;
                analyzeBtn.innerHTML = '<span class="btn-icon">🔎</span> Analyze & Debug';
            }
        }, 500);
    }

    function displayResults(markdown) {
        // Convert markdown to HTML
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

    function loadExample(exampleKey) {
        const example = examples[exampleKey];
        if (example) {
            errorLogInput.value = example.error;
            codeInput.value = example.code;
            languageSelect.value = example.language;
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            // Highlight the inputs briefly
            [errorLogInput, codeInput].forEach(input => {
                input.style.borderColor = '#3b82f6';
                setTimeout(() => {
                    input.style.borderColor = '';
                }, 1000);
            });
        }
    }

    function showError(message) {
        // Create temporary error notification
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ef4444;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Add keyboard shortcut info
    console.log('%c🔍 Debug Assistant Loaded', 'color: #3b82f6; font-size: 16px; font-weight: bold;');
    console.log('%cKeyboard Shortcut: Ctrl+Enter to analyze', 'color: #94a3b8; font-size: 12px;');
});

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
