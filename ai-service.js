// AI Integration Service for OpenAI and Anthropic Claude
class AIService {
    constructor() {
        this.providers = {
            openai: {
                name: 'OpenAI GPT-4',
                endpoint: 'https://api.openai.com/v1/chat/completions',
                model: 'gpt-4-turbo-preview'
            },
            anthropic: {
                name: 'Anthropic Claude',
                endpoint: 'https://api.anthropic.com/v1/messages',
                model: 'claude-3-5-sonnet-20241022'
            }
        };
        
        this.currentProvider = 'openai';
        this.apiKey = this.loadApiKey();
    }

    loadApiKey() {
        // Load API key from localStorage
        const provider = this.currentProvider;
        return localStorage.getItem(`${provider}_api_key`) || '';
    }

    saveApiKey(provider, apiKey) {
        localStorage.setItem(`${provider}_api_key`, apiKey);
        if (provider === this.currentProvider) {
            this.apiKey = apiKey;
        }
    }

    setProvider(provider) {
        if (this.providers[provider]) {
            this.currentProvider = provider;
            this.apiKey = this.loadApiKey();
        }
    }

    async analyzeWithAI(errorLog, code, language) {
        if (!this.apiKey) {
            throw new Error('API key not configured. Please add your API key in settings.');
        }

        const prompt = this.buildPrompt(errorLog, code, language);
        
        try {
            if (this.currentProvider === 'openai') {
                return await this.callOpenAI(prompt);
            } else if (this.currentProvider === 'anthropic') {
                return await this.callAnthropic(prompt);
            }
        } catch (error) {
            console.error('AI API Error:', error);
            throw new Error(`AI Analysis failed: ${error.message}`);
        }
    }

    buildPrompt(errorLog, code, language) {
        return `You are an expert debugging assistant. A developer has encountered an error in their ${language} code.

ERROR LOG:
\`\`\`
${errorLog}
\`\`\`

CODE:
\`\`\`${language}
${code}
\`\`\`

Please analyze this error and provide a response in the following EXACT markdown format:

### Root Cause
(Explain the root cause in 2-3 simple sentences without jargon)

### Faulty Code
\`Line X: [code line]\` // Brief note why this is problematic

### Fix
\`\`\`${language}
(Provide the corrected code - just the affected lines or function)
\`\`\`

### Recommendation
(Provide additional recommendations to prevent similar errors)

Be direct, technical, and helpful. Focus on clarity.`;
    }

    async callOpenAI(prompt) {
        const response = await fetch(this.providers.openai.endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`
            },
            body: JSON.stringify({
                model: this.providers.openai.model,
                messages: [
                    {
                        role: 'system',
                        content: 'You are an expert code debugging assistant. Provide clear, concise analysis of errors.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.3,
                max_tokens: 2000
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'OpenAI API request failed');
        }

        const data = await response.json();
        return data.choices[0].message.content;
    }

    async callAnthropic(prompt) {
        const response = await fetch(this.providers.anthropic.endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': this.apiKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: this.providers.anthropic.model,
                max_tokens: 2000,
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.3
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'Anthropic API request failed');
        }

        const data = await response.json();
        return data.content[0].text;
    }

    isConfigured() {
        return this.apiKey && this.apiKey.length > 0;
    }

    getProviderName() {
        return this.providers[this.currentProvider].name;
    }
}

// Export for use in app.js
window.AIService = AIService;
