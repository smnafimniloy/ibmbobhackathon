// Code Sandbox Execution Service
class CodeSandbox {
    constructor() {
        this.workers = new Map();
        this.executionTimeout = 5000; // 5 seconds default timeout
    }

    async executeCode(code, language, input = '') {
        try {
            switch (language.toLowerCase()) {
                case 'javascript':
                case 'typescript':
                    return await this.executeJavaScript(code, input);
                case 'python':
                    return await this.executePython(code, input);
                default:
                    throw new Error(`Execution not supported for ${language}`);
            }
        } catch (error) {
            return {
                success: false,
                output: '',
                error: error.message,
                executionTime: 0
            };
        }
    }

    async executeJavaScript(code, input) {
        const startTime = performance.now();
        
        return new Promise((resolve) => {
            // Create isolated execution context
            const sandbox = {
                console: {
                    log: (...args) => {
                        sandbox._output.push(args.map(arg => 
                            typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
                        ).join(' '));
                    },
                    error: (...args) => {
                        sandbox._errors.push(args.map(arg => String(arg)).join(' '));
                    }
                },
                _output: [],
                _errors: [],
                _input: input
            };

            // Wrap code in try-catch
            const wrappedCode = `
                (function() {
                    'use strict';
                    ${code}
                })();
            `;

            try {
                // Create function with limited scope
                const fn = new Function(
                    'console',
                    '_output',
                    '_errors',
                    '_input',
                    wrappedCode
                );

                // Execute with timeout
                const timeoutId = setTimeout(() => {
                    resolve({
                        success: false,
                        output: sandbox._output.join('\n'),
                        error: 'Execution timeout (5 seconds)',
                        executionTime: performance.now() - startTime
                    });
                }, this.executionTimeout);

                fn(sandbox.console, sandbox._output, sandbox._errors, sandbox._input);
                clearTimeout(timeoutId);

                const executionTime = performance.now() - startTime;

                resolve({
                    success: sandbox._errors.length === 0,
                    output: sandbox._output.join('\n'),
                    error: sandbox._errors.join('\n'),
                    executionTime: Math.round(executionTime)
                });
            } catch (error) {
                const executionTime = performance.now() - startTime;
                resolve({
                    success: false,
                    output: sandbox._output.join('\n'),
                    error: error.message,
                    executionTime: Math.round(executionTime)
                });
            }
        });
    }

    async executePython(code, input) {
        // Python execution requires Pyodide (WebAssembly Python)
        if (!window.pyodide) {
            return {
                success: false,
                output: '',
                error: 'Python runtime not loaded. Loading Pyodide...',
                executionTime: 0,
                needsSetup: true
            };
        }

        const startTime = performance.now();

        try {
            // Redirect stdout
            await window.pyodide.runPythonAsync(`
import sys
from io import StringIO
sys.stdout = StringIO()
sys.stderr = StringIO()
            `);

            // Execute user code
            await window.pyodide.runPythonAsync(code);

            // Get output
            const stdout = await window.pyodide.runPythonAsync('sys.stdout.getvalue()');
            const stderr = await window.pyodide.runPythonAsync('sys.stderr.getvalue()');

            const executionTime = performance.now() - startTime;

            return {
                success: !stderr,
                output: stdout,
                error: stderr,
                executionTime: Math.round(executionTime)
            };
        } catch (error) {
            const executionTime = performance.now() - startTime;
            return {
                success: false,
                output: '',
                error: error.message,
                executionTime: Math.round(executionTime)
            };
        }
    }

    async loadPyodide() {
        if (window.pyodide) {
            return true;
        }

        try {
            // Load Pyodide from CDN
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js';
            
            await new Promise((resolve, reject) => {
                script.onload = resolve;
                script.onerror = reject;
                document.head.appendChild(script);
            });

            // Initialize Pyodide
            window.pyodide = await loadPyodide({
                indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/'
            });

            return true;
        } catch (error) {
            console.error('Failed to load Pyodide:', error);
            return false;
        }
    }

    validateCode(code, language) {
        // Basic validation
        if (!code || code.trim().length === 0) {
            return { valid: false, error: 'Code cannot be empty' };
        }

        // Check for dangerous patterns
        const dangerousPatterns = [
            /eval\s*\(/i,
            /Function\s*\(/i,
            /import\s+os/i,
            /import\s+subprocess/i,
            /__import__/i,
            /document\./i,
            /window\./i,
            /localStorage/i,
            /sessionStorage/i,
            /fetch\s*\(/i,
            /XMLHttpRequest/i
        ];

        for (const pattern of dangerousPatterns) {
            if (pattern.test(code)) {
                return { 
                    valid: false, 
                    error: 'Code contains potentially unsafe operations' 
                };
            }
        }

        return { valid: true };
    }

    async testFix(originalCode, fixedCode, language, testInput = '') {
        const validation = this.validateCode(fixedCode, language);
        if (!validation.valid) {
            return {
                success: false,
                error: validation.error,
                comparison: null
            };
        }

        // Execute both versions
        const [originalResult, fixedResult] = await Promise.all([
            this.executeCode(originalCode, language, testInput),
            this.executeCode(fixedCode, language, testInput)
        ]);

        return {
            success: true,
            original: originalResult,
            fixed: fixedResult,
            comparison: {
                errorFixed: originalResult.success === false && fixedResult.success === true,
                outputChanged: originalResult.output !== fixedResult.output,
                performanceImproved: fixedResult.executionTime < originalResult.executionTime
            }
        };
    }
}

// Export for use in app.js
window.CodeSandbox = CodeSandbox;
