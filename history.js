// Error History Tracking Service
class HistoryService {
    constructor() {
        this.storageKey = 'debug_assistant_history';
        this.maxHistoryItems = 50;
        this.history = this.loadHistory();
    }

    loadHistory() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Failed to load history:', error);
            return [];
        }
    }

    saveHistory() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.history));
        } catch (error) {
            console.error('Failed to save history:', error);
        }
    }

    addEntry(errorLog, code, language, analysis, method = 'rule-based') {
        const entry = {
            id: this.generateId(),
            timestamp: new Date().toISOString(),
            errorLog: this.truncate(errorLog, 500),
            code: this.truncate(code, 1000),
            language,
            analysis: this.truncate(analysis, 2000),
            method, // 'rule-based' or 'ai'
            tags: this.extractTags(errorLog, language)
        };

        // Add to beginning of array
        this.history.unshift(entry);

        // Limit history size
        if (this.history.length > this.maxHistoryItems) {
            this.history = this.history.slice(0, this.maxHistoryItems);
        }

        this.saveHistory();
        return entry.id;
    }

    getEntry(id) {
        return this.history.find(entry => entry.id === id);
    }

    getAllEntries() {
        return [...this.history];
    }

    getRecentEntries(count = 10) {
        return this.history.slice(0, count);
    }

    searchHistory(query) {
        const lowerQuery = query.toLowerCase();
        return this.history.filter(entry => 
            entry.errorLog.toLowerCase().includes(lowerQuery) ||
            entry.code.toLowerCase().includes(lowerQuery) ||
            entry.language.toLowerCase().includes(lowerQuery) ||
            entry.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
        );
    }

    filterByLanguage(language) {
        return this.history.filter(entry => 
            entry.language.toLowerCase() === language.toLowerCase()
        );
    }

    filterByDateRange(startDate, endDate) {
        const start = new Date(startDate).getTime();
        const end = new Date(endDate).getTime();
        
        return this.history.filter(entry => {
            const entryTime = new Date(entry.timestamp).getTime();
            return entryTime >= start && entryTime <= end;
        });
    }

    deleteEntry(id) {
        this.history = this.history.filter(entry => entry.id !== id);
        this.saveHistory();
    }

    clearHistory() {
        this.history = [];
        this.saveHistory();
    }

    exportHistory(format = 'json') {
        if (format === 'json') {
            return JSON.stringify(this.history, null, 2);
        } else if (format === 'csv') {
            return this.toCSV();
        }
        return '';
    }

    toCSV() {
        const headers = ['ID', 'Timestamp', 'Language', 'Method', 'Error (truncated)', 'Tags'];
        const rows = this.history.map(entry => [
            entry.id,
            entry.timestamp,
            entry.language,
            entry.method,
            `"${entry.errorLog.replace(/"/g, '""')}"`,
            entry.tags.join('; ')
        ]);

        return [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');
    }

    importHistory(data, format = 'json') {
        try {
            if (format === 'json') {
                const imported = JSON.parse(data);
                if (Array.isArray(imported)) {
                    this.history = [...imported, ...this.history];
                    this.history = this.history.slice(0, this.maxHistoryItems);
                    this.saveHistory();
                    return { success: true, count: imported.length };
                }
            }
            return { success: false, error: 'Invalid format' };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    getStatistics() {
        const stats = {
            totalEntries: this.history.length,
            byLanguage: {},
            byMethod: {},
            byDate: {},
            commonErrors: {}
        };

        this.history.forEach(entry => {
            // Count by language
            stats.byLanguage[entry.language] = (stats.byLanguage[entry.language] || 0) + 1;

            // Count by method
            stats.byMethod[entry.method] = (stats.byMethod[entry.method] || 0) + 1;

            // Count by date
            const date = entry.timestamp.split('T')[0];
            stats.byDate[date] = (stats.byDate[date] || 0) + 1;

            // Count common error types
            entry.tags.forEach(tag => {
                stats.commonErrors[tag] = (stats.commonErrors[tag] || 0) + 1;
            });
        });

        return stats;
    }

    generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    truncate(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }

    extractTags(errorLog, language) {
        const tags = [language];
        
        // Common error patterns
        const patterns = {
            'null-reference': /null|undefined|NullPointerException/i,
            'type-error': /TypeError|type error/i,
            'syntax-error': /SyntaxError|syntax error/i,
            'index-error': /IndexError|ArrayIndexOutOfBounds/i,
            'name-error': /NameError|not defined|cannot find symbol/i,
            'async-error': /Promise|async|await/i,
            'timeout': /timeout|timed out/i,
            'network-error': /network|fetch|request failed/i
        };

        for (const [tag, pattern] of Object.entries(patterns)) {
            if (pattern.test(errorLog)) {
                tags.push(tag);
            }
        }

        return tags;
    }

    formatTimestamp(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
        
        return date.toLocaleDateString();
    }
}

// Export for use in app.js
window.HistoryService = HistoryService;
