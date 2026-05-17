// Core debugging engine with rule-based error analysis
class DebugAssistant {
    constructor() {
        this.errorPatterns = this.initializeErrorPatterns();
    }

    initializeErrorPatterns() {
        return {
            javascript: [
                {
                    pattern: /Cannot read propert(y|ies) ['"](\w+)['"] of (undefined|null)/i,
                    analyze: (error, code, match) => ({
                        rootCause: `You're trying to access a property "${match[2]}" on an object that is ${match[3]}. This happens when a variable hasn't been initialized, a function returns nothing, or an object doesn't exist yet.`,
                        faultyPattern: new RegExp(`\\.${match[2]}\\b`, 'g'),
                        suggestion: `Check if the object exists before accessing its properties using optional chaining (?.) or a conditional check.`,
                        fix: (line) => {
                            if (line.includes(`.${match[2]}`)) {
                                return line.replace(`.${match[2]}`, `?.${match[2]}`);
                            }
                            return line;
                        }
                    })
                },
                {
                    pattern: /(\w+) is not defined/i,
                    analyze: (error, code, match) => ({
                        rootCause: `The variable or function "${match[1]}" is being used before it's declared or imported. JavaScript needs to know what "${match[1]}" is before you can use it.`,
                        faultyPattern: new RegExp(`\\b${match[1]}\\b`, 'g'),
                        suggestion: `Declare the variable with 'let', 'const', or 'var', or import it if it's from another module.`,
                        fix: (line) => line
                    })
                },
                {
                    pattern: /Cannot read property 'length' of (undefined|null)/i,
                    analyze: (error, code, match) => ({
                        rootCause: `You're trying to check the length of an array or string that is ${match[1]}. The variable doesn't contain a valid array or string value.`,
                        faultyPattern: /\.length/g,
                        suggestion: `Add a check to ensure the variable exists and is an array/string before accessing .length.`,
                        fix: (line) => {
                            if (line.includes('.length')) {
                                const varMatch = line.match(/(\w+)\.length/);
                                if (varMatch) {
                                    return line.replace(`${varMatch[1]}.length`, `${varMatch[1]}?.length || 0`);
                                }
                            }
                            return line;
                        }
                    })
                },
                {
                    pattern: /Unexpected token/i,
                    analyze: (error, code, match) => ({
                        rootCause: `JavaScript found a character or symbol it didn't expect at this location. This is usually a syntax error like a missing bracket, comma, or quote.`,
                        faultyPattern: /[{}\[\]()]/g,
                        suggestion: `Check for missing or extra brackets, parentheses, commas, or quotes. Make sure all opening symbols have matching closing symbols.`,
                        fix: (line) => line
                    })
                },
                {
                    pattern: /(\w+) is not a function/i,
                    analyze: (error, code, match) => ({
                        rootCause: `You're trying to call "${match[1]}" as a function, but it's not a function. It might be undefined, null, or a different data type like a string or number.`,
                        faultyPattern: new RegExp(`${match[1]}\\s*\\(`, 'g'),
                        suggestion: `Verify that "${match[1]}" is actually a function. Check if it's properly defined or imported.`,
                        fix: (line) => line
                    })
                },
                {
                    pattern: /Promise.*reject|Unhandled promise rejection/i,
                    analyze: (error, code, match) => ({
                        rootCause: `An asynchronous operation (Promise) failed but wasn't properly handled. When promises reject, you need to catch the error to prevent crashes.`,
                        faultyPattern: /\.then\(/g,
                        suggestion: `Add a .catch() handler to your promise chain or use try-catch with async/await.`,
                        fix: (line) => {
                            if (line.includes('.then(') && !line.includes('.catch(')) {
                                return line.trim() + '\n  .catch(error => console.error("Error:", error))';
                            }
                            return line;
                        }
                    })
                }
            ],
            python: [
                {
                    pattern: /NameError: name '(\w+)' is not defined/i,
                    analyze: (error, code, match) => ({
                        rootCause: `Python can't find a variable or function named "${match[1]}". It either hasn't been defined yet, or there's a typo in the name.`,
                        faultyPattern: new RegExp(`\\b${match[1]}\\b`, 'g'),
                        suggestion: `Define the variable before using it, check for typos, or import it if it's from a module.`,
                        fix: (line) => line
                    })
                },
                {
                    pattern: /TypeError: '(\w+)' object is not subscriptable/i,
                    analyze: (error, code, match) => ({
                        rootCause: `You're trying to use square brackets [] on a ${match[1]} object, but this type doesn't support indexing. Only lists, tuples, strings, and dictionaries can be accessed with brackets.`,
                        faultyPattern: /\[.*\]/g,
                        suggestion: `Check the type of your variable. If it should be a list or dict, make sure it's properly initialized.`,
                        fix: (line) => line
                    })
                },
                {
                    pattern: /IndexError: list index out of range/i,
                    analyze: (error, code, match) => ({
                        rootCause: `You're trying to access a position in a list that doesn't exist. For example, accessing index 5 in a list that only has 3 items.`,
                        faultyPattern: /\[\d+\]/g,
                        suggestion: `Check the length of your list before accessing an index, or use try-except to handle the error gracefully.`,
                        fix: (line) => {
                            const match = line.match(/(\w+)\[(\d+)\]/);
                            if (match) {
                                return `if len(${match[1]}) > ${match[2]}:\n    ${line}`;
                            }
                            return line;
                        }
                    })
                },
                {
                    pattern: /AttributeError: '(\w+)' object has no attribute '(\w+)'/i,
                    analyze: (error, code, match) => ({
                        rootCause: `The ${match[1]} object doesn't have a property or method called "${match[2]}". Either the attribute doesn't exist, or you're calling it on the wrong type of object.`,
                        faultyPattern: new RegExp(`\\.${match[2]}\\b`, 'g'),
                        suggestion: `Check the object's type and available attributes. Use dir(object) to see what attributes are available.`,
                        fix: (line) => line
                    })
                },
                {
                    pattern: /IndentationError/i,
                    analyze: (error, code, match) => ({
                        rootCause: `Python requires consistent indentation (spaces or tabs, not mixed). Your code has inconsistent spacing at the beginning of lines.`,
                        faultyPattern: /^\s+/gm,
                        suggestion: `Use consistent indentation throughout your code. Most Python developers use 4 spaces per indentation level.`,
                        fix: (line) => line
                    })
                },
                {
                    pattern: /TypeError: unsupported operand type/i,
                    analyze: (error, code, match) => ({
                        rootCause: `You're trying to perform an operation (like +, -, *, /) between incompatible data types. For example, adding a string to a number.`,
                        faultyPattern: /[+\-*\/]/g,
                        suggestion: `Convert variables to compatible types before the operation. Use int(), str(), or float() to convert types.`,
                        fix: (line) => line
                    })
                }
            ],
            java: [
                {
                    pattern: /NullPointerException/i,
                    analyze: (error, code, match) => ({
                        rootCause: `You're trying to use an object that is null (doesn't point to any object in memory). This is like trying to open a door that doesn't exist.`,
                        faultyPattern: /\.\w+\(/g,
                        suggestion: `Check if the object is null before using it. Use if (object != null) or Optional in modern Java.`,
                        fix: (line) => {
                            const match = line.match(/(\w+)\.\w+/);
                            if (match) {
                                return `if (${match[1]} != null) {\n    ${line}\n}`;
                            }
                            return line;
                        }
                    })
                },
                {
                    pattern: /ArrayIndexOutOfBoundsException/i,
                    analyze: (error, code, match) => ({
                        rootCause: `You're trying to access an array position that doesn't exist. Arrays are zero-indexed, so valid indices are 0 to length-1.`,
                        faultyPattern: /\[\d+\]/g,
                        suggestion: `Check the array length before accessing an index. Use array.length to get the size.`,
                        fix: (line) => line
                    })
                },
                {
                    pattern: /cannot find symbol.*variable (\w+)/i,
                    analyze: (error, code, match) => ({
                        rootCause: `Java can't find a variable named "${match[1]}". It either hasn't been declared, is out of scope, or has a typo.`,
                        faultyPattern: new RegExp(`\\b${match[1]}\\b`, 'g'),
                        suggestion: `Declare the variable with its type before using it, or check for typos in the variable name.`,
                        fix: (line) => line
                    })
                }
            ],
            generic: [
                {
                    pattern: /syntax error/i,
                    analyze: (error, code, match) => ({
                        rootCause: `The code has invalid syntax - the structure doesn't follow the language's rules. This is like a grammatical error in writing.`,
                        faultyPattern: /[{}\[\]()]/g,
                        suggestion: `Check for missing brackets, parentheses, semicolons, or quotes. Make sure all opening symbols have matching closing symbols.`,
                        fix: (line) => line
                    })
                },
                {
                    pattern: /timeout|timed out/i,
                    analyze: (error, code, match) => ({
                        rootCause: `An operation took too long to complete and was automatically stopped. This often happens with network requests, database queries, or infinite loops.`,
                        faultyPattern: /while|for/g,
                        suggestion: `Check for infinite loops, optimize slow operations, or increase the timeout limit if the operation legitimately needs more time.`,
                        fix: (line) => line
                    })
                }
            ]
        };
    }

    analyzeError(errorLog, code, language) {
        const patterns = this.errorPatterns[language] || this.errorPatterns.generic;
        
        // Try language-specific patterns first
        for (const pattern of patterns) {
            const match = errorLog.match(pattern.pattern);
            if (match) {
                return this.generateAnalysis(pattern.analyze(errorLog, code, match), code, errorLog);
            }
        }

        // Try generic patterns
        for (const pattern of this.errorPatterns.generic) {
            const match = errorLog.match(pattern.pattern);
            if (match) {
                return this.generateAnalysis(pattern.analyze(errorLog, code, match), code, errorLog);
            }
        }

        // Fallback analysis
        return this.generateFallbackAnalysis(errorLog, code, language);
    }

    generateAnalysis(analysis, code, errorLog) {
        const lines = code.split('\n');
        const faultyLines = [];
        
        lines.forEach((line, index) => {
            if (analysis.faultyPattern && analysis.faultyPattern.test(line)) {
                faultyLines.push({
                    lineNumber: index + 1,
                    content: line.trim(),
                    fixed: analysis.fix ? analysis.fix(line) : line
                });
            }
        });

        return {
            rootCause: analysis.rootCause,
            faultyLines: faultyLines.length > 0 ? faultyLines : this.extractLinesFromError(errorLog, code),
            suggestion: analysis.suggestion,
            fix: analysis.fix
        };
    }

    extractLinesFromError(errorLog, code) {
        // Try to extract line numbers from error log
        const lineMatch = errorLog.match(/line (\d+)|:(\d+):/i);
        if (lineMatch) {
            const lineNum = parseInt(lineMatch[1] || lineMatch[2]);
            const lines = code.split('\n');
            if (lineNum > 0 && lineNum <= lines.length) {
                return [{
                    lineNumber: lineNum,
                    content: lines[lineNum - 1].trim(),
                    fixed: lines[lineNum - 1]
                }];
            }
        }
        return [];
    }

    generateFallbackAnalysis(errorLog, code, language) {
        return {
            rootCause: `An error occurred in your ${language} code. The error message suggests there's an issue with the code structure or logic. Review the error details and the code carefully.`,
            faultyLines: this.extractLinesFromError(errorLog, code),
            suggestion: `Read the error message carefully - it often contains clues about what went wrong. Check the line number mentioned in the error, and review the code logic around that area.`,
            fix: null
        };
    }

    formatResult(analysis, language) {
        let result = `### Root Cause\n${analysis.rootCause}\n\n`;

        if (analysis.faultyLines.length > 0) {
            result += `### Faulty Code\n`;
            analysis.faultyLines.forEach(line => {
                result += `\`Line ${line.lineNumber}: ${line.content}\` `;
                result += `// ⚠️ This line is causing the error\n`;
            });
            result += `\n`;
        }

        if (analysis.fix && analysis.faultyLines.length > 0) {
            result += `### Fix\n\`\`\`${language}\n`;
            analysis.faultyLines.forEach(line => {
                const fixedLine = analysis.fix(line.content);
                if (fixedLine !== line.content) {
                    result += `${fixedLine}\n`;
                }
            });
            result += `\`\`\`\n\n`;
        }

        result += `### Recommendation\n${analysis.suggestion}`;

        return result;
    }
}

// Export for use in app.js
window.DebugAssistant = DebugAssistant;
