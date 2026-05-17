// Machine Learning & Adaptive System
class LearningSystem {
    constructor() {
        this.learningData = this.loadLearningData();
        this.feedbackData = this.loadFeedbackData();
        this.storageKey = 'debug_assistant_learning';
        this.feedbackKey = 'debug_assistant_feedback';
    }

    loadLearningData() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            return stored ? JSON.parse(stored) : {
                errorPatterns: {},
                successfulFixes: {},
                commonMistakes: {},
                userPreferences: {}
            };
        } catch (error) {
            console.error('Failed to load learning data:', error);
            return { errorPatterns: {}, successfulFixes: {}, commonMistakes: {}, userPreferences: {} };
        }
    }

    loadFeedbackData() {
        try {
            const stored = localStorage.getItem(this.feedbackKey);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            return [];
        }
    }

    saveLearningData() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.learningData));
        } catch (error) {
            console.error('Failed to save learning data:', error);
        }
    }

    saveFeedbackData() {
        try {
            localStorage.setItem(this.feedbackKey, JSON.stringify(this.feedbackData));
        } catch (error) {
            console.error('Failed to save feedback data:', error);
        }
    }

    // Learn from user feedback
    recordFeedback(errorLog, code, language, analysis, feedback) {
        const entry = {
            id: this.generateId(),
            timestamp: new Date().toISOString(),
            errorLog: this.extractErrorSignature(errorLog),
            language,
            analysis,
            feedback: {
                helpful: feedback.helpful,
                rating: feedback.rating,
                comment: feedback.comment,
                correctFix: feedback.correctFix
            }
        };

        this.feedbackData.push(entry);
        
        // Limit feedback history
        if (this.feedbackData.length > 100) {
            this.feedbackData = this.feedbackData.slice(-100);
        }

        this.saveFeedbackData();

        // Update learning data based on feedback
        if (feedback.helpful && feedback.correctFix) {
            this.learnSuccessfulFix(errorLog, code, language, feedback.correctFix);
        }

        return entry.id;
    }

    // Learn from successful fixes
    learnSuccessfulFix(errorLog, originalCode, language, fixedCode) {
        const signature = this.extractErrorSignature(errorLog);
        const pattern = this.extractPattern(errorLog, originalCode, fixedCode);

        if (!this.learningData.successfulFixes[language]) {
            this.learningData.successfulFixes[language] = {};
        }

        if (!this.learningData.successfulFixes[language][signature]) {
            this.learningData.successfulFixes[language][signature] = {
                count: 0,
                patterns: [],
                lastSeen: null
            };
        }

        const fixData = this.learningData.successfulFixes[language][signature];
        fixData.count++;
        fixData.lastSeen = new Date().toISOString();
        fixData.patterns.push(pattern);

        // Keep only last 10 patterns
        if (fixData.patterns.length > 10) {
            fixData.patterns = fixData.patterns.slice(-10);
        }

        this.saveLearningData();
    }

    // Extract error signature for pattern matching
    extractErrorSignature(errorLog) {
        // Remove line numbers, file paths, and specific values
        let signature = errorLog
            .replace(/line \d+/gi, 'line X')
            .replace(/:\d+:\d+/g, ':X:X')
            .replace(/\d+/g, 'N')
            .replace(/['"][^'"]*['"]/g, 'STRING')
            .replace(/\/[^\s]+/g, 'PATH');

        // Extract main error type
        const errorMatch = signature.match(/(\w+Error|\w+Exception):/);
        if (errorMatch) {
            return errorMatch[1];
        }

        return signature.substring(0, 100);
    }

    // Extract fix pattern
    extractPattern(errorLog, originalCode, fixedCode) {
        const diff = this.computeDiff(originalCode, fixedCode);
        
        return {
            errorSignature: this.extractErrorSignature(errorLog),
            changes: diff,
            timestamp: new Date().toISOString()
        };
    }

    // Simple diff computation
    computeDiff(original, fixed) {
        const originalLines = original.split('\n');
        const fixedLines = fixed.split('\n');
        const changes = [];

        const maxLen = Math.max(originalLines.length, fixedLines.length);
        
        for (let i = 0; i < maxLen; i++) {
            const origLine = originalLines[i] || '';
            const fixedLine = fixedLines[i] || '';

            if (origLine !== fixedLine) {
                changes.push({
                    line: i + 1,
                    original: origLine,
                    fixed: fixedLine,
                    type: !origLine ? 'added' : !fixedLine ? 'removed' : 'modified'
                });
            }
        }

        return changes;
    }

    // Suggest fix based on learned patterns
    suggestFix(errorLog, code, language) {
        const signature = this.extractErrorSignature(errorLog);
        
        if (!this.learningData.successfulFixes[language]) {
            return null;
        }

        const fixData = this.learningData.successfulFixes[language][signature];
        if (!fixData || fixData.patterns.length === 0) {
            return null;
        }

        // Find most common pattern
        const patternFrequency = {};
        fixData.patterns.forEach(pattern => {
            const key = JSON.stringify(pattern.changes);
            patternFrequency[key] = (patternFrequency[key] || 0) + 1;
        });

        const mostCommon = Object.entries(patternFrequency)
            .sort((a, b) => b[1] - a[1])[0];

        if (mostCommon) {
            return {
                confidence: mostCommon[1] / fixData.patterns.length,
                pattern: JSON.parse(mostCommon[0]),
                timesUsed: fixData.count,
                suggestion: this.applyPattern(code, JSON.parse(mostCommon[0]))
            };
        }

        return null;
    }

    // Apply learned pattern to code
    applyPattern(code, changes) {
        const lines = code.split('\n');
        let result = [...lines];

        // Sort changes by line number (descending) to avoid index issues
        const sortedChanges = [...changes].sort((a, b) => b.line - a.line);

        for (const change of sortedChanges) {
            const lineIndex = change.line - 1;
            
            if (change.type === 'modified' && lineIndex < result.length) {
                result[lineIndex] = change.fixed;
            } else if (change.type === 'added') {
                result.splice(lineIndex, 0, change.fixed);
            } else if (change.type === 'removed' && lineIndex < result.length) {
                result.splice(lineIndex, 1);
            }
        }

        return result.join('\n');
    }

    // Track common mistakes
    recordCommonMistake(errorType, language, context) {
        if (!this.learningData.commonMistakes[language]) {
            this.learningData.commonMistakes[language] = {};
        }

        if (!this.learningData.commonMistakes[language][errorType]) {
            this.learningData.commonMistakes[language][errorType] = {
                count: 0,
                contexts: []
            };
        }

        const mistake = this.learningData.commonMistakes[language][errorType];
        mistake.count++;
        mistake.contexts.push({
            context,
            timestamp: new Date().toISOString()
        });

        // Keep only last 20 contexts
        if (mistake.contexts.length > 20) {
            mistake.contexts = mistake.contexts.slice(-20);
        }

        this.saveLearningData();
    }

    // Get insights from learning data
    getInsights() {
        const insights = {
            mostCommonErrors: [],
            mostSuccessfulFixes: [],
            learningProgress: {},
            recommendations: []
        };

        // Analyze common errors
        for (const [language, mistakes] of Object.entries(this.learningData.commonMistakes)) {
            for (const [errorType, data] of Object.entries(mistakes)) {
                insights.mostCommonErrors.push({
                    language,
                    errorType,
                    count: data.count,
                    lastSeen: data.contexts[data.contexts.length - 1]?.timestamp
                });
            }
        }

        insights.mostCommonErrors.sort((a, b) => b.count - a.count);
        insights.mostCommonErrors = insights.mostCommonErrors.slice(0, 10);

        // Analyze successful fixes
        for (const [language, fixes] of Object.entries(this.learningData.successfulFixes)) {
            for (const [signature, data] of Object.entries(fixes)) {
                insights.mostSuccessfulFixes.push({
                    language,
                    errorSignature: signature,
                    timesFixed: data.count,
                    lastUsed: data.lastSeen
                });
            }
        }

        insights.mostSuccessfulFixes.sort((a, b) => b.timesFixed - a.timesFixed);
        insights.mostSuccessfulFixes = insights.mostSuccessfulFixes.slice(0, 10);

        // Generate recommendations
        insights.recommendations = this.generateRecommendations();

        return insights;
    }

    // Generate personalized recommendations
    generateRecommendations() {
        const recommendations = [];

        // Analyze feedback patterns
        const positiveCount = this.feedbackData.filter(f => f.feedback.helpful).length;
        const totalCount = this.feedbackData.length;

        if (totalCount > 10) {
            const accuracy = (positiveCount / totalCount) * 100;
            
            if (accuracy < 70) {
                recommendations.push({
                    type: 'improvement',
                    message: 'Consider using AI analysis for better accuracy',
                    priority: 'high'
                });
            }
        }

        // Check for repeated errors
        const errorCounts = {};
        for (const [language, mistakes] of Object.entries(this.learningData.commonMistakes)) {
            for (const [errorType, data] of Object.entries(mistakes)) {
                if (data.count > 5) {
                    recommendations.push({
                        type: 'learning',
                        message: `You frequently encounter ${errorType} in ${language}. Consider reviewing best practices.`,
                        priority: 'medium',
                        resources: this.getResourcesForError(errorType, language)
                    });
                }
            }
        }

        return recommendations;
    }

    // Get learning resources for specific errors
    getResourcesForError(errorType, language) {
        const resources = {
            'TypeError': [
                'MDN: JavaScript Type Errors',
                'Understanding Type Systems'
            ],
            'SyntaxError': [
                'Language Syntax Guide',
                'Common Syntax Mistakes'
            ],
            'ReferenceError': [
                'Variable Scope and Hoisting',
                'Declaration Best Practices'
            ]
        };

        return resources[errorType] || ['General debugging resources'];
    }

    // Export learning data
    exportLearningData() {
        return {
            learningData: this.learningData,
            feedbackData: this.feedbackData,
            insights: this.getInsights(),
            exportedAt: new Date().toISOString()
        };
    }

    // Import learning data
    importLearningData(data) {
        try {
            if (data.learningData) {
                this.learningData = data.learningData;
                this.saveLearningData();
            }
            if (data.feedbackData) {
                this.feedbackData = data.feedbackData;
                this.saveFeedbackData();
            }
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Clear learning data
    clearLearningData() {
        this.learningData = {
            errorPatterns: {},
            successfulFixes: {},
            commonMistakes: {},
            userPreferences: {}
        };
        this.feedbackData = [];
        this.saveLearningData();
        this.saveFeedbackData();
    }

    // Get statistics
    getStatistics() {
        return {
            totalFeedback: this.feedbackData.length,
            positiveFeedback: this.feedbackData.filter(f => f.feedback.helpful).length,
            totalLearnedPatterns: Object.values(this.learningData.successfulFixes)
                .reduce((sum, lang) => sum + Object.keys(lang).length, 0),
            languagesTracked: Object.keys(this.learningData.commonMistakes).length,
            mostActiveLanguage: this.getMostActiveLanguage()
        };
    }

    getMostActiveLanguage() {
        const counts = {};
        
        for (const [language, mistakes] of Object.entries(this.learningData.commonMistakes)) {
            counts[language] = Object.values(mistakes)
                .reduce((sum, m) => sum + m.count, 0);
        }

        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])[0]?.[0] || 'none';
    }

    generateId() {
        return `learning-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
}

// Export for use in app
window.LearningSystem = LearningSystem;
