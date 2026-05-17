// Plugin System for Extensibility
class PluginSystem {
    constructor() {
        this.plugins = new Map();
        this.hooks = new Map();
        this.loadedPlugins = this.loadPluginState();
    }

    loadPluginState() {
        try {
            const stored = localStorage.getItem('debug_assistant_plugins');
            return stored ? JSON.parse(stored) : {};
        } catch (error) {
            console.error('Failed to load plugin state:', error);
            return {};
        }
    }

    savePluginState() {
        try {
            localStorage.setItem('debug_assistant_plugins', JSON.stringify(this.loadedPlugins));
        } catch (error) {
            console.error('Failed to save plugin state:', error);
        }
    }

    // Register a new plugin
    registerPlugin(plugin) {
        const validation = this.validatePlugin(plugin);
        if (!validation.valid) {
            throw new Error(`Invalid plugin: ${validation.errors.join(', ')}`);
        }

        const pluginId = plugin.id || this.generatePluginId(plugin.name);
        
        const pluginWrapper = {
            id: pluginId,
            name: plugin.name,
            version: plugin.version || '1.0.0',
            description: plugin.description || '',
            author: plugin.author || 'unknown',
            enabled: true,
            installed: new Date().toISOString(),
            
            // Plugin capabilities
            analyzers: plugin.analyzers || [],
            transformers: plugin.transformers || [],
            validators: plugin.validators || [],
            exporters: plugin.exporters || [],
            
            // Lifecycle hooks
            onInit: plugin.onInit,
            onAnalyze: plugin.onAnalyze,
            onResult: plugin.onResult,
            onError: plugin.onError,
            
            // Configuration
            config: plugin.config || {},
            settings: plugin.settings || {}
        };

        this.plugins.set(pluginId, pluginWrapper);
        this.loadedPlugins[pluginId] = { enabled: true, config: pluginWrapper.config };
        this.savePluginState();

        // Initialize plugin
        if (pluginWrapper.onInit) {
            pluginWrapper.onInit();
        }

        return pluginId;
    }

    // Unregister plugin
    unregisterPlugin(pluginId) {
        const plugin = this.plugins.get(pluginId);
        if (!plugin) return false;

        // Call cleanup if available
        if (plugin.onDestroy) {
            plugin.onDestroy();
        }

        this.plugins.delete(pluginId);
        delete this.loadedPlugins[pluginId];
        this.savePluginState();
        return true;
    }

    // Enable/disable plugin
    togglePlugin(pluginId) {
        const plugin = this.plugins.get(pluginId);
        if (!plugin) return false;

        plugin.enabled = !plugin.enabled;
        this.loadedPlugins[pluginId].enabled = plugin.enabled;
        this.savePluginState();
        return plugin.enabled;
    }

    // Get plugin by ID
    getPlugin(pluginId) {
        return this.plugins.get(pluginId);
    }

    // Get all plugins
    getAllPlugins() {
        return Array.from(this.plugins.values());
    }

    // Get enabled plugins
    getEnabledPlugins() {
        return Array.from(this.plugins.values()).filter(p => p.enabled);
    }

    // Execute plugin analyzers
    async executeAnalyzers(errorLog, code, language) {
        const results = [];
        
        for (const plugin of this.getEnabledPlugins()) {
            if (plugin.analyzers && plugin.analyzers.length > 0) {
                for (const analyzer of plugin.analyzers) {
                    try {
                        const result = await analyzer(errorLog, code, language, plugin.config);
                        if (result) {
                            results.push({
                                pluginId: plugin.id,
                                pluginName: plugin.name,
                                result
                            });
                        }
                    } catch (error) {
                        console.error(`Plugin ${plugin.name} analyzer failed:`, error);
                    }
                }
            }
        }

        return results;
    }

    // Execute transformers on results
    async executeTransformers(analysis, context) {
        let transformed = analysis;

        for (const plugin of this.getEnabledPlugins()) {
            if (plugin.transformers && plugin.transformers.length > 0) {
                for (const transformer of plugin.transformers) {
                    try {
                        transformed = await transformer(transformed, context, plugin.config);
                    } catch (error) {
                        console.error(`Plugin ${plugin.name} transformer failed:`, error);
                    }
                }
            }
        }

        return transformed;
    }

    // Execute validators
    async executeValidators(code, language) {
        const validations = [];

        for (const plugin of this.getEnabledPlugins()) {
            if (plugin.validators && plugin.validators.length > 0) {
                for (const validator of plugin.validators) {
                    try {
                        const result = await validator(code, language, plugin.config);
                        if (result) {
                            validations.push({
                                pluginId: plugin.id,
                                pluginName: plugin.name,
                                result
                            });
                        }
                    } catch (error) {
                        console.error(`Plugin ${plugin.name} validator failed:`, error);
                    }
                }
            }
        }

        return validations;
    }

    // Hook system for extensibility
    registerHook(hookName, callback, priority = 10) {
        if (!this.hooks.has(hookName)) {
            this.hooks.set(hookName, []);
        }

        this.hooks.get(hookName).push({ callback, priority });
        
        // Sort by priority (lower number = higher priority)
        this.hooks.get(hookName).sort((a, b) => a.priority - b.priority);
    }

    async executeHook(hookName, ...args) {
        const hooks = this.hooks.get(hookName);
        if (!hooks) return args[0]; // Return original data if no hooks

        let data = args[0];

        for (const hook of hooks) {
            try {
                const result = await hook.callback(data, ...args.slice(1));
                if (result !== undefined) {
                    data = result;
                }
            } catch (error) {
                console.error(`Hook ${hookName} failed:`, error);
            }
        }

        return data;
    }

    // Load plugin from URL
    async loadPluginFromURL(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error('Failed to fetch plugin');

            const pluginCode = await response.text();
            
            // Create isolated scope for plugin
            const pluginScope = {
                console: console,
                fetch: fetch,
                localStorage: localStorage
            };

            // Execute plugin code in isolated scope
            const pluginFactory = new Function('scope', `
                with(scope) {
                    ${pluginCode}
                    return plugin;
                }
            `);

            const plugin = pluginFactory(pluginScope);
            return this.registerPlugin(plugin);
        } catch (error) {
            throw new Error(`Failed to load plugin: ${error.message}`);
        }
    }

    // Load plugin from file
    async loadPluginFromFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = async (e) => {
                try {
                    const pluginCode = e.target.result;
                    const plugin = eval(`(${pluginCode})`);
                    const pluginId = this.registerPlugin(plugin);
                    resolve(pluginId);
                } catch (error) {
                    reject(error);
                }
            };

            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }

    // Validate plugin structure
    validatePlugin(plugin) {
        const errors = [];

        if (!plugin.name || typeof plugin.name !== 'string') {
            errors.push('Plugin must have a name');
        }

        if (!plugin.version) {
            errors.push('Plugin must have a version');
        }

        // Check if plugin has at least one capability
        const hasCapability = 
            (plugin.analyzers && plugin.analyzers.length > 0) ||
            (plugin.transformers && plugin.transformers.length > 0) ||
            (plugin.validators && plugin.validators.length > 0) ||
            (plugin.exporters && plugin.exporters.length > 0);

        if (!hasCapability) {
            errors.push('Plugin must have at least one capability (analyzer, transformer, validator, or exporter)');
        }

        return {
            valid: errors.length === 0,
            errors
        };
    }

    // Update plugin configuration
    updatePluginConfig(pluginId, config) {
        const plugin = this.plugins.get(pluginId);
        if (!plugin) return false;

        plugin.config = { ...plugin.config, ...config };
        this.loadedPlugins[pluginId].config = plugin.config;
        this.savePluginState();
        return true;
    }

    // Export plugin
    exportPlugin(pluginId) {
        const plugin = this.plugins.get(pluginId);
        if (!plugin) return null;

        return JSON.stringify({
            name: plugin.name,
            version: plugin.version,
            description: plugin.description,
            author: plugin.author,
            config: plugin.config,
            settings: plugin.settings
        }, null, 2);
    }

    generatePluginId(name) {
        return `plugin-${name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
    }

    // Built-in example plugins
    getExamplePlugins() {
        return [
            {
                name: 'Security Analyzer',
                version: '1.0.0',
                description: 'Analyzes code for common security vulnerabilities',
                author: 'Debug Assistant Team',
                analyzers: [
                    async (errorLog, code, language) => {
                        const vulnerabilities = [];
                        
                        // Check for SQL injection patterns
                        if (/query.*\+.*user|execute.*\+.*input/i.test(code)) {
                            vulnerabilities.push({
                                type: 'SQL Injection Risk',
                                severity: 'high',
                                message: 'Potential SQL injection vulnerability detected'
                            });
                        }

                        // Check for XSS patterns
                        if (/innerHTML.*\+|document\.write.*\+/i.test(code)) {
                            vulnerabilities.push({
                                type: 'XSS Risk',
                                severity: 'high',
                                message: 'Potential XSS vulnerability detected'
                            });
                        }

                        return vulnerabilities.length > 0 ? { vulnerabilities } : null;
                    }
                ]
            },
            {
                name: 'Performance Analyzer',
                version: '1.0.0',
                description: 'Identifies performance issues in code',
                author: 'Debug Assistant Team',
                analyzers: [
                    async (errorLog, code, language) => {
                        const issues = [];

                        // Check for nested loops
                        if (/for.*for.*for/s.test(code)) {
                            issues.push({
                                type: 'Performance',
                                message: 'Nested loops detected - O(n³) complexity'
                            });
                        }

                        // Check for synchronous operations in loops
                        if (/for.*await|while.*await/s.test(code)) {
                            issues.push({
                                type: 'Performance',
                                message: 'Synchronous async operations in loop - consider Promise.all()'
                            });
                        }

                        return issues.length > 0 ? { performanceIssues: issues } : null;
                    }
                ]
            },
            {
                name: 'Best Practices Checker',
                version: '1.0.0',
                description: 'Checks code against best practices',
                author: 'Debug Assistant Team',
                validators: [
                    async (code, language) => {
                        const suggestions = [];

                        if (language === 'javascript' || language === 'typescript') {
                            // Check for var usage
                            if (/\bvar\s+\w+/.test(code)) {
                                suggestions.push({
                                    type: 'Best Practice',
                                    message: 'Use const or let instead of var'
                                });
                            }

                            // Check for == usage
                            if (/[^=!]==[^=]/.test(code)) {
                                suggestions.push({
                                    type: 'Best Practice',
                                    message: 'Use === instead of == for comparison'
                                });
                            }
                        }

                        return suggestions.length > 0 ? { suggestions } : null;
                    }
                ]
            }
        ];
    }

    // Install example plugin
    installExamplePlugin(pluginName) {
        const examples = this.getExamplePlugins();
        const plugin = examples.find(p => p.name === pluginName);
        
        if (!plugin) return false;
        
        return this.registerPlugin(plugin);
    }
}

// Export for use in app
window.PluginSystem = PluginSystem;
