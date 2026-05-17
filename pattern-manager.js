// Dynamic Pattern Management System
class PatternManager {
    constructor() {
        this.customPatterns = this.loadCustomPatterns();
        this.communityPatterns = [];
        this.storageKey = 'debug_assistant_custom_patterns';
    }

    loadCustomPatterns() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            return stored ? JSON.parse(stored) : {};
        } catch (error) {
            console.error('Failed to load custom patterns:', error);
            return {};
        }
    }

    saveCustomPatterns() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.customPatterns));
        } catch (error) {
            console.error('Failed to save custom patterns:', error);
        }
    }

    addCustomPattern(language, pattern) {
        if (!this.customPatterns[language]) {
            this.customPatterns[language] = [];
        }

        const newPattern = {
            id: this.generateId(),
            name: pattern.name,
            pattern: pattern.pattern,
            description: pattern.description,
            rootCause: pattern.rootCause,
            suggestion: pattern.suggestion,
            fixTemplate: pattern.fixTemplate,
            examples: pattern.examples || [],
            tags: pattern.tags || [],
            author: pattern.author || 'user',
            created: new Date().toISOString(),
            enabled: true,
            usageCount: 0
        };

        this.customPatterns[language].push(newPattern);
        this.saveCustomPatterns();
        return newPattern.id;
    }

    updatePattern(language, patternId, updates) {
        const patterns = this.customPatterns[language];
        if (!patterns) return false;

        const index = patterns.findIndex(p => p.id === patternId);
        if (index === -1) return false;

        patterns[index] = { ...patterns[index], ...updates };
        this.saveCustomPatterns();
        return true;
    }

    deletePattern(language, patternId) {
        const patterns = this.customPatterns[language];
        if (!patterns) return false;

        const index = patterns.findIndex(p => p.id === patternId);
        if (index === -1) return false;

        patterns.splice(index, 1);
        this.saveCustomPatterns();
        return true;
    }

    togglePattern(language, patternId) {
        const patterns = this.customPatterns[language];
        if (!patterns) return false;

        const pattern = patterns.find(p => p.id === patternId);
        if (!pattern) return false;

        pattern.enabled = !pattern.enabled;
        this.saveCustomPatterns();
        return pattern.enabled;
    }

    getPatterns(language) {
        return this.customPatterns[language] || [];
    }

    getAllPatterns() {
        return this.customPatterns;
    }

    searchPatterns(query) {
        const results = [];
        const lowerQuery = query.toLowerCase();

        for (const [language, patterns] of Object.entries(this.customPatterns)) {
            for (const pattern of patterns) {
                if (
                    pattern.name.toLowerCase().includes(lowerQuery) ||
                    pattern.description.toLowerCase().includes(lowerQuery) ||
                    pattern.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
                ) {
                    results.push({ language, ...pattern });
                }
            }
        }

        return results;
    }

    importPatterns(data, format = 'json') {
        try {
            let patterns;
            
            if (format === 'json') {
                patterns = JSON.parse(data);
            } else if (format === 'yaml') {
                // Simple YAML parser for patterns
                patterns = this.parseYAML(data);
            }

            // Merge with existing patterns
            for (const [language, languagePatterns] of Object.entries(patterns)) {
                if (!this.customPatterns[language]) {
                    this.customPatterns[language] = [];
                }
                this.customPatterns[language].push(...languagePatterns);
            }

            this.saveCustomPatterns();
            return { success: true, count: Object.keys(patterns).length };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    exportPatterns(format = 'json') {
        if (format === 'json') {
            return JSON.stringify(this.customPatterns, null, 2);
        } else if (format === 'yaml') {
            return this.toYAML(this.customPatterns);
        }
        return '';
    }

    // Load patterns from external URL
    async loadFromURL(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error('Failed to fetch patterns');
            
            const data = await response.json();
            return this.importPatterns(JSON.stringify(data));
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Community pattern sharing
    async fetchCommunityPatterns() {
        // This would connect to a community pattern repository
        // For now, return example patterns
        this.communityPatterns = [
            {
                id: 'community-1',
                language: 'javascript',
                name: 'React Hook Dependency Warning',
                pattern: /React Hook .* has a missing dependency/i,
                description: 'Missing dependency in useEffect/useCallback',
                rootCause: 'React Hook is using a variable that is not listed in the dependency array',
                suggestion: 'Add the missing dependency to the array or remove it if not needed',
                author: 'community',
                downloads: 1250,
                rating: 4.8
            }
        ];
        return this.communityPatterns;
    }

    installCommunityPattern(patternId) {
        const pattern = this.communityPatterns.find(p => p.id === patternId);
        if (!pattern) return false;

        return this.addCustomPattern(pattern.language, pattern);
    }

    // Pattern validation
    validatePattern(pattern) {
        const errors = [];

        if (!pattern.name || pattern.name.trim().length < 3) {
            errors.push('Pattern name must be at least 3 characters');
        }

        if (!pattern.pattern) {
            errors.push('Pattern regex is required');
        } else {
            try {
                new RegExp(pattern.pattern);
            } catch (e) {
                errors.push('Invalid regex pattern: ' + e.message);
            }
        }

        if (!pattern.rootCause || pattern.rootCause.length < 10) {
            errors.push('Root cause explanation must be at least 10 characters');
        }

        if (!pattern.suggestion || pattern.suggestion.length < 10) {
            errors.push('Suggestion must be at least 10 characters');
        }

        return {
            valid: errors.length === 0,
            errors
        };
    }

    // Test pattern against sample error
    testPattern(pattern, sampleError) {
        try {
            const regex = new RegExp(pattern.pattern, 'i');
            const match = sampleError.match(regex);
            
            return {
                matches: !!match,
                captureGroups: match ? match.slice(1) : [],
                fullMatch: match ? match[0] : null
            };
        } catch (error) {
            return {
                matches: false,
                error: error.message
            };
        }
    }

    // Pattern statistics
    getPatternStats() {
        const stats = {
            totalPatterns: 0,
            byLanguage: {},
            mostUsed: [],
            recentlyAdded: []
        };

        for (const [language, patterns] of Object.entries(this.customPatterns)) {
            stats.totalPatterns += patterns.length;
            stats.byLanguage[language] = patterns.length;

            // Track most used
            patterns.forEach(p => {
                if (p.usageCount > 0) {
                    stats.mostUsed.push({ language, ...p });
                }
            });

            // Track recently added
            stats.recentlyAdded.push(...patterns.map(p => ({ language, ...p })));
        }

        // Sort most used
        stats.mostUsed.sort((a, b) => b.usageCount - a.usageCount);
        stats.mostUsed = stats.mostUsed.slice(0, 10);

        // Sort recently added
        stats.recentlyAdded.sort((a, b) => 
            new Date(b.created) - new Date(a.created)
        );
        stats.recentlyAdded = stats.recentlyAdded.slice(0, 10);

        return stats;
    }

    incrementUsage(language, patternId) {
        const patterns = this.customPatterns[language];
        if (!patterns) return;

        const pattern = patterns.find(p => p.id === patternId);
        if (pattern) {
            pattern.usageCount = (pattern.usageCount || 0) + 1;
            this.saveCustomPatterns();
        }
    }

    generateId() {
        return `pattern-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    // Simple YAML parser for patterns
    parseYAML(yaml) {
        // Basic YAML parsing - in production, use a proper YAML library
        const patterns = {};
        const lines = yaml.split('\n');
        let currentLanguage = null;
        let currentPattern = null;

        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('language:')) {
                currentLanguage = trimmed.split(':')[1].trim();
                patterns[currentLanguage] = patterns[currentLanguage] || [];
            } else if (trimmed.startsWith('- name:')) {
                if (currentPattern) {
                    patterns[currentLanguage].push(currentPattern);
                }
                currentPattern = { name: trimmed.split(':')[1].trim() };
            } else if (currentPattern && trimmed.includes(':')) {
                const [key, ...valueParts] = trimmed.split(':');
                currentPattern[key.trim()] = valueParts.join(':').trim();
            }
        }

        if (currentPattern && currentLanguage) {
            patterns[currentLanguage].push(currentPattern);
        }

        return patterns;
    }

    toYAML(patterns) {
        let yaml = '';
        for (const [language, languagePatterns] of Object.entries(patterns)) {
            yaml += `language: ${language}\n`;
            yaml += 'patterns:\n';
            for (const pattern of languagePatterns) {
                yaml += `  - name: ${pattern.name}\n`;
                yaml += `    pattern: ${pattern.pattern}\n`;
                yaml += `    description: ${pattern.description}\n`;
                yaml += `    rootCause: ${pattern.rootCause}\n`;
                yaml += `    suggestion: ${pattern.suggestion}\n`;
                yaml += '\n';
            }
        }
        return yaml;
    }
}

// Export for use in app
window.PatternManager = PatternManager;
