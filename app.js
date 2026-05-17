// Ultimate Edition - Main Application Controller
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all systems
    const debugAssistant = new DebugAssistant();
    const aiService = new AIService();
    const codeSandbox = new CodeSandbox();
    const historyService = new HistoryService();
    const patternManager = new PatternManager();
    const pluginSystem = new PluginSystem();
    const learningSystem = new LearningSystem();
    
    // DOM Elements
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const errorLogInput = document.getElementById('errorLog');
    const codeInput = document.getElementById('codeInput');
    const languageSelect = document.getElementById('language');
    const analysisMethodSelect = document.getElementById('analysisMethod');
    const resultSection = document.getElementById('resultSection');
    const resultContent = document.getElementById('resultContent');
    
    // State
    let currentAnalysis = null;
    let currentCode = null;
    let currentLanguage = null;
    let currentErrorLog = null;

    // Tab Navigation
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.dataset.tab;
            switchTab(tabName);
        });
    });

    function switchTab(tabName) {
        tabs.forEach(t => t.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.querySelector(`[data-content="${tabName}"]`).classList.add('active');
        
        // Load tab-specific content
        if (tabName === 'patterns') loadPatterns();
        if (tabName === 'plugins') loadPlugins();
        if (tabName === 'learning') loadLearningInsights();
    }

    // Analysis
    analyzeBtn.addEventListener('click', async () => {
        const errorLog = errorLogInput.value.trim();
        const code = codeInput.value.trim();
        const language = languageSelect.value;
        const method = analysisMethodSelect.value;

        if (!errorLog || !code) {
            showNotification('Please enter both error log and code', 'error');
            return;
        }

        currentErrorLog = errorLog;
        currentCode = code;
        currentLanguage = language;

        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = '<span class="loading"></span> Analyzing...';

        try {
            let result;

            // Check for learned patterns first
            const learnedFix = learningSystem.suggestFix(errorLog, code, language);
            if (learnedFix && learnedFix.confidence > 0.7) {
                result = `### Learned Pattern Match (${Math.round(learnedFix.confidence * 100)}% confidence)\n\n`;
                result += `This error has been successfully fixed ${learnedFix.timesUsed} times before.\n\n`;
                result += `### Suggested Fix\n\`\`\`${language}\n${learnedFix.suggestion}\n\`\`\`\n\n`;
                result += `### Original Analysis\n\n`;
            } else {
                result = '';
            }

            // Run custom patterns
            const customPatterns = patternManager.getPatterns(language);
            let customMatch = null;
            for (const pattern of customPatterns) {
                if (pattern.enabled) {
                    const test = patternManager.testPattern(pattern, errorLog);
                    if (test.matches) {
                        customMatch = pattern;
                        patternManager.incrementUsage(language, pattern.id);
                        break;
                    }
                }
            }

            if (customMatch) {
                result += `### Custom Pattern: ${customMatch.name}\n\n`;
                result += `**Root Cause:** ${customMatch.rootCause}\n\n`;
                result += `**Suggestion:** ${customMatch.suggestion}\n\n`;
            }

            // Run plugin analyzers
            const pluginResults = await pluginSystem.executeAnalyzers(errorLog, code, language);
            if (pluginResults.length > 0) {
                result += `### Plugin Analysis\n\n`;
                pluginResults.forEach(pr => {
                    result += `**${pr.pluginName}:**\n`;
                    result += JSON.stringify(pr.result, null, 2) + '\n\n';
                });
            }

            // Main analysis
            if (method === 'rule-based') {
                const analysis = debugAssistant.analyzeError(errorLog, code, language);
                result += debugAssistant.formatResult(analysis, language);
            } else {
                aiService.setProvider(method);
                const aiResult = await aiService.analyzeWithAI(errorLog, code, language);
                result += aiResult;
            }

            // Transform result through plugins
            result = await pluginSystem.executeTransformers(result, { errorLog, code, language });

            currentAnalysis = result;

            // Save to history
            historyService.addEntry(errorLog, code, language, result, method);

            // Track for learning
            const errorType = learningSystem.extractErrorSignature(errorLog);
            learningSystem.recordCommonMistake(errorType, language, { code: code.substring(0, 100) });

            displayResults(result);

        } catch (error) {
            showNotification(`Analysis failed: ${error.message}`, 'error');
        } finally {
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = '<span class="btn-icon">🔎</span> Analyze & Debug';
        }
    });

    function displayResults(markdown) {
        const html = markdownToHtml(markdown);
        resultContent.innerHTML = html;
        resultSection.classList.remove('hidden');
        resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function markdownToHtml(markdown) {
        let html = markdown;
        html = html.replace(/### (.*?)$/gm, '<h3>$1</h3>');
        html = html.replace(/## (.*?)$/gm, '<h2>$1</h2>');
        html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
            return `<pre><code class="language-${lang || 'text'}">${escapeHtml(code.trim())}</code></pre>`;
        });
        html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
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

    // Feedback
    document.getElementById('feedbackBtn')?.addEventListener('click', () => {
        document.getElementById('feedbackModal').classList.add('active');
    });

    document.getElementById('feedbackForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const helpful = document.querySelector('[data-helpful].selected')?.dataset.helpful === 'true';
        const rating = parseInt(document.getElementById('feedbackRating').value);
        const comment = document.getElementById('feedbackComment').value;

        learningSystem.recordFeedback(currentErrorLog, currentCode, currentLanguage, currentAnalysis, {
            helpful,
            rating,
            comment
        });

        showNotification('Thank you for your feedback!', 'success');
        closeModal('feedbackModal');
    });

    // Patterns Management
    document.getElementById('addPatternBtn')?.addEventListener('click', () => {
        document.getElementById('patternModal').classList.add('active');
    });

    document.getElementById('patternForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const pattern = {
            name: document.getElementById('patternName').value,
            pattern: document.getElementById('patternRegex').value,
            description: document.getElementById('patternName').value,
            rootCause: document.getElementById('patternRootCause').value,
            suggestion: document.getElementById('patternSuggestion').value
        };

        const language = document.getElementById('patternLanguage').value;
        
        const validation = patternManager.validatePattern(pattern);
        if (!validation.valid) {
            showNotification(validation.errors.join(', '), 'error');
            return;
        }

        patternManager.addCustomPattern(language, pattern);
        showNotification('Pattern added successfully!', 'success');
        closeModal('patternModal');
        loadPatterns();
    });

    function loadPatterns() {
        const patternList = document.getElementById('patternList');
        if (!patternList) return;

        const allPatterns = patternManager.getAllPatterns();
        let html = '';

        for (const [language, patterns] of Object.entries(allPatterns)) {
            patterns.forEach(pattern => {
                html += `
                    <div class="pattern-item">
                        <div class="pattern-info">
                            <h4>${pattern.name}</h4>
                            <p style="color: var(--text-secondary); font-size: 0.9rem;">
                                ${language} | Used ${pattern.usageCount || 0} times
                            </p>
                        </div>
                        <div class="pattern-actions">
                            <button class="btn-small btn-toggle" onclick="togglePattern('${language}', '${pattern.id}')">
                                ${pattern.enabled ? '✓ Enabled' : '✗ Disabled'}
                            </button>
                            <button class="btn-small btn-delete" onclick="deletePattern('${language}', '${pattern.id}')">
                                Delete
                            </button>
                        </div>
                    </div>
                `;
            });
        }

        patternList.innerHTML = html || '<p style="color: var(--text-secondary);">No custom patterns yet. Add one to get started!</p>';
    }

    // Plugins Management
    document.getElementById('browsePluginsBtn')?.addEventListener('click', () => {
        const examples = pluginSystem.getExamplePlugins();
        let html = '<h3>Example Plugins</h3><div class="plugin-list">';
        
        examples.forEach(plugin => {
            html += `
                <div class="plugin-item">
                    <div class="plugin-info">
                        <h4>${plugin.name}</h4>
                        <p style="color: var(--text-secondary); font-size: 0.9rem;">
                            ${plugin.description}
                        </p>
                    </div>
                    <button class="btn-small btn-edit" onclick="installExamplePlugin('${plugin.name}')">
                        Install
                    </button>
                </div>
            `;
        });
        
        html += '</div>';
        showModal('Plugin Examples', html);
    });

    function loadPlugins() {
        const pluginList = document.getElementById('pluginList');
        if (!pluginList) return;

        const plugins = pluginSystem.getAllPlugins();
        let html = '';

        plugins.forEach(plugin => {
            html += `
                <div class="plugin-item">
                    <div class="plugin-info">
                        <h4>${plugin.name} <span style="color: var(--text-secondary); font-size: 0.8rem;">v${plugin.version}</span></h4>
                        <p style="color: var(--text-secondary); font-size: 0.9rem;">
                            ${plugin.description}
                        </p>
                    </div>
                    <div class="plugin-actions">
                        <button class="btn-small btn-toggle" onclick="togglePlugin('${plugin.id}')">
                            ${plugin.enabled ? '✓ Enabled' : '✗ Disabled'}
                        </button>
                        <button class="btn-small btn-delete" onclick="uninstallPlugin('${plugin.id}')">
                            Uninstall
                        </button>
                    </div>
                </div>
            `;
        });

        pluginList.innerHTML = html || '<p style="color: var(--text-secondary);">No plugins installed. Browse examples to get started!</p>';
    }

    // Learning Insights
    function loadLearningInsights() {
        const insights = learningSystem.getInsights();
        const stats = learningSystem.getStatistics();
        
        const insightsGrid = document.getElementById('insightsGrid');
        if (insightsGrid) {
            insightsGrid.innerHTML = `
                <div class="insight-card">
                    <h4>Total Feedback</h4>
                    <div class="insight-value">${stats.totalFeedback}</div>
                </div>
                <div class="insight-card">
                    <h4>Positive Rate</h4>
                    <div class="insight-value">${stats.totalFeedback > 0 ? Math.round((stats.positiveFeedback / stats.totalFeedback) * 100) : 0}%</div>
                </div>
                <div class="insight-card">
                    <h4>Learned Patterns</h4>
                    <div class="insight-value">${stats.totalLearnedPatterns}</div>
                </div>
                <div class="insight-card">
                    <h4>Most Active</h4>
                    <div class="insight-value" style="font-size: 1.5rem;">${stats.mostActiveLanguage}</div>
                </div>
            `;
        }

        const recommendationList = document.getElementById('recommendationList');
        if (recommendationList) {
            let html = '';
            insights.recommendations.forEach(rec => {
                html += `
                    <div class="recommendation ${rec.priority}">
                        <h4>${rec.type}</h4>
                        <p>${rec.message}</p>
                    </div>
                `;
            });
            recommendationList.innerHTML = html || '<p style="color: var(--text-secondary);">No recommendations yet. Keep using the system!</p>';
        }
    }

    // Global functions for onclick handlers
    window.togglePattern = (language, patternId) => {
        patternManager.togglePattern(language, patternId);
        loadPatterns();
    };

    window.deletePattern = (language, patternId) => {
        if (confirm('Delete this pattern?')) {
            patternManager.deletePattern(language, patternId);
            loadPatterns();
        }
    };

    window.togglePlugin = (pluginId) => {
        pluginSystem.togglePlugin(pluginId);
        loadPlugins();
    };

    window.uninstallPlugin = (pluginId) => {
        if (confirm('Uninstall this plugin?')) {
            pluginSystem.unregisterPlugin(pluginId);
            loadPlugins();
        }
    };

    window.installExamplePlugin = (pluginName) => {
        pluginSystem.installExamplePlugin(pluginName);
        showNotification(`${pluginName} installed!`, 'success');
        loadPlugins();
    };

    window.closeModal = (modalId) => {
        document.getElementById(modalId).classList.remove('active');
    };

    function showNotification(message, type = 'info') {
        const colors = { error: '#ef4444', success: '#10b981', info: '#3b82f6', warning: '#f59e0b' };
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed; top: 20px; right: 20px; background: ${colors[type]};
            color: white; padding: 15px 20px; border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3); z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }

    // Initialize
    console.log('%c🚀 Debug Assistant Ultimate Edition Loaded', 'color: #3b82f6; font-size: 16px; font-weight: bold;');
    console.log('%cFeatures: AI, Patterns, Plugins, Learning, Sandbox, History', 'color: #94a3b8; font-size: 12px;');
});
