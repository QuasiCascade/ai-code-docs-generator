// Initialize Lucide icons
lucide.createIcons();

// Theme management
const themeToggle = document.getElementById('themeToggle');
const html = document.documentElement;

// Check for saved theme preference or default to light mode
const currentTheme = localStorage.getItem('theme') || 'light';
html.classList.toggle('dark', currentTheme === 'dark');

themeToggle.addEventListener('click', () => {
    const isDark = html.classList.contains('dark');
    html.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'light' : 'dark');
    
    // Update icon
    const icon = themeToggle.querySelector('i');
    icon.setAttribute('data-lucide', isDark ? 'sun' : 'moon');
    lucide.createIcons();
});

// DOM elements
const codeInput = document.getElementById('codeInput');
const charCount = document.getElementById('charCount');
const generateDocs = document.getElementById('generateDocs');
const docsOutput = document.getElementById('docsOutput');
const loadingState = document.getElementById('loadingState');
const copyDocs = document.getElementById('copyDocs');
const downloadDocs = document.getElementById('downloadDocs');
const clearCode = document.getElementById('clearCode');
const languageSelect = document.getElementById('languageSelect');
const aiProvider = document.getElementById('aiProvider');
const apiKeyBtn = document.getElementById('apiKeyBtn');
const apiKeyModal = document.getElementById('apiKeyModal');
const closeModal = document.getElementById('closeModal');
const cancelModal = document.getElementById('cancelModal');
const saveApiKeys = document.getElementById('saveApiKeys');
const openaiKey = document.getElementById('openaiKey');
const geminiKey = document.getElementById('geminiKey');
const claudeKey = document.getElementById('claudeKey');

// Character counter
codeInput.addEventListener('input', () => {
    charCount.textContent = codeInput.value.length;
    generateDocs.disabled = codeInput.value.trim().length === 0;
});

// Clear code
clearCode.addEventListener('click', () => {
    codeInput.value = '';
    charCount.textContent = '0';
    generateDocs.disabled = true;
    docsOutput.innerHTML = `
        <div class="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
            <div class="text-center">
                <i data-lucide="file-text" class="w-12 h-12 mx-auto mb-4 opacity-50"></i>
                <p>Generated documentation will appear here</p>
                <p class="text-xs mt-2">Paste your code and click "Generate Docs" to start</p>
            </div>
        </div>
    `;
    copyDocs.disabled = true;
    downloadDocs.disabled = true;
    lucide.createIcons();
});

// API Key Management
function getApiKeys() {
    return {
        openai: localStorage.getItem('openai_api_key'),
        gemini: localStorage.getItem('gemini_api_key'),
        claude: localStorage.getItem('claude_api_key')
    };
}

function saveApiKey(provider, key) {
    localStorage.setItem(`${provider}_api_key`, key);
}

// AI API Integration Functions
async function analyzeWithOpenAI(code, language) {
    const apiKey = getApiKeys().openai;
    if (!apiKey) throw new Error('OpenAI API key not configured');

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: "gpt-3.5-turbo",
            messages: [{
                role: "system",
                content: "You are a code documentation expert. Analyze the provided code and generate comprehensive, well-structured documentation in Markdown format. Include function descriptions, parameters, return values, usage examples, and best practices."
            }, {
                role: "user", 
                content: `Analyze this ${language} code and provide detailed documentation:\n\n${code}`
            }],
            max_tokens: 2000,
            temperature: 0.3
        })
    });

    if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
}

async function analyzeWithGemini(code, language) {
    const apiKey = getApiKeys().gemini;
    if (!apiKey) throw new Error('Gemini API key not configured');

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: `You are a code documentation expert. Analyze this ${language} code and generate comprehensive documentation in Markdown format. Include function descriptions, parameters, return values, usage examples, and best practices:\n\n${code}`
                }]
            }],
            generationConfig: {
                temperature: 0.3,
                maxOutputTokens: 2000
            }
        })
    });

    if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
}

async function analyzeWithClaude(code, language) {
    const apiKey = getApiKeys().claude;
    if (!apiKey) throw new Error('Claude API key not configured');

    const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
            'x-api-key': apiKey,
            'Content-Type': 'application/json',
            'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
            model: "claude-3-sonnet-20240229",
            max_tokens: 2000,
            messages: [{
                role: "user",
                content: `You are a code documentation expert. Analyze this ${language} code and generate comprehensive documentation in Markdown format. Include function descriptions, parameters, return values, usage examples, and best practices:\n\n${code}`
            }],
            temperature: 0.3
        })
    });

    if (!response.ok) {
        throw new Error(`Claude API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.content[0].text;
}

// AI-style code analysis functions (fallback)
function analyzeCodeStructure(code, language) {
    const analysis = {
        functions: [],
        classes: [],
        variables: [],
        imports: [],
        complexity: 'Low',
        lineCount: code.split('\n').length
    };

    // Simple pattern matching for different languages
    const patterns = {
        javascript: {
            functions: /function\s+(\w+)\s*\([^)]*\)|const\s+(\w+)\s*=\s*\([^)]*\)\s*=>/g,
            classes: /class\s+(\w+)/g,
            variables: /(?:let|const|var)\s+(\w+)/g,
            imports: /import\s+.*?from\s+['"]([^'"]+)['"]/g
        },
        python: {
            functions: /def\s+(\w+)\s*\(/g,
            classes: /class\s+(\w+)/g,
            variables: /(\w+)\s*=/g,
            imports: /(?:import\s+(\w+)|from\s+(\w+)\s+import)/g
        },
        java: {
            functions: /(?:public|private|protected)?\s*(?:static)?\s*\w+\s+(\w+)\s*\(/g,
            classes: /(?:public\s+)?class\s+(\w+)/g,
            variables: /(?:public|private|protected)?\s*(?:static)?\s*\w+\s+(\w+)\s*[=;]/g,
            imports: /import\s+([^;]+);/g
        }
    };

    const langPatterns = patterns[language] || patterns.javascript;

    // Extract functions
    let match;
    while ((match = langPatterns.functions.exec(code)) !== null) {
        analysis.functions.push(match[1] || match[2]);
    }

    // Extract classes
    while ((match = langPatterns.classes.exec(code)) !== null) {
        analysis.classes.push(match[1]);
    }

    // Extract variables (limit to avoid too many)
    let varCount = 0;
    while ((match = langPatterns.variables.exec(code)) !== null && varCount < 10) {
        if (match[1] && !analysis.functions.includes(match[1])) {
            analysis.variables.push(match[1]);
            varCount++;
        }
    }

    // Extract imports
    while ((match = langPatterns.imports.exec(code)) !== null) {
        analysis.imports.push(match[1] || match[2]);
    }

    // Determine complexity
    const totalElements = analysis.functions.length + analysis.classes.length;
    if (totalElements > 10 || analysis.lineCount > 200) {
        analysis.complexity = 'High';
    } else if (totalElements > 5 || analysis.lineCount > 100) {
        analysis.complexity = 'Medium';
    }

    return analysis;
}

function generateDocumentation(code, language, analysis) {
    const timestamp = new Date().toLocaleString();
    
    let documentation = `# Code Documentation\n\n`;
    documentation += `**Generated on:** ${timestamp}\n`;
    documentation += `**Language:** ${language.charAt(0).toUpperCase() + language.slice(1)}\n`;
    documentation += `**Complexity:** ${analysis.complexity}\n`;
    documentation += `**Lines of Code:** ${analysis.lineCount}\n\n`;

    // Overview
    documentation += `## Overview\n\n`;
    documentation += `This ${language} code contains:\n`;
    documentation += `- ${analysis.functions.length} function(s)\n`;
    documentation += `- ${analysis.classes.length} class(es)\n`;
    documentation += `- ${analysis.variables.length} variable(s)\n`;
    documentation += `- ${analysis.imports.length} import(s)\n\n`;

    // Functions
    if (analysis.functions.length > 0) {
        documentation += `## Functions\n\n`;
        analysis.functions.forEach(func => {
            documentation += `### \`${func}()\`\n`;
            documentation += `- **Purpose:** Handles ${func.toLowerCase().replace(/([A-Z])/g, ' $1').trim()} functionality\n`;
            documentation += `- **Parameters:** To be documented based on implementation\n`;
            documentation += `- **Returns:** To be documented based on implementation\n\n`;
        });
    }

    // Classes
    if (analysis.classes.length > 0) {
        documentation += `## Classes\n\n`;
        analysis.classes.forEach(cls => {
            documentation += `### \`${cls}\`\n`;
            documentation += `- **Purpose:** Represents ${cls.toLowerCase().replace(/([A-Z])/g, ' $1').trim()} entity\n`;
            documentation += `- **Properties:** To be documented based on implementation\n`;
            documentation += `- **Methods:** To be documented based on implementation\n\n`;
        });
    }

    // Variables
    if (analysis.variables.length > 0) {
        documentation += `## Variables\n\n`;
        analysis.variables.forEach(variable => {
            documentation += `- **\`${variable}\`:** ${variable.toLowerCase().replace(/([A-Z])/g, ' $1').trim()} data\n`;
        });
        documentation += `\n`;
    }

    // Imports/Dependencies
    if (analysis.imports.length > 0) {
        documentation += `## Dependencies\n\n`;
        analysis.imports.forEach(imp => {
            documentation += `- **\`${imp}\`:** External library/module\n`;
        });
        documentation += `\n`;
    }

    // Usage example
    documentation += `## Usage Example\n\n`;
    documentation += `\`\`\`${language}\n`;
    if (analysis.functions.length > 0) {
        documentation += `// Example usage of ${analysis.functions[0]}\n`;
        documentation += `${analysis.functions[0]}();\n`;
    } else {
        documentation += `// Add usage examples here\n`;
    }
    documentation += `\`\`\`\n\n`;

    // Best practices
    documentation += `## Recommendations\n\n`;
    documentation += `- Add proper error handling\n`;
    documentation += `- Include input validation\n`;
    documentation += `- Add unit tests\n`;
    documentation += `- Consider performance optimization\n`;
    documentation += `- Add detailed comments for complex logic\n\n`;

    // Footer
    documentation += `---\n`;
    documentation += `*Documentation generated by AI Code Documentation Generator*\n`;

    return documentation;
}

// Generate documentation
generateDocs.addEventListener('click', async () => {
    const code = codeInput.value.trim();
    const language = languageSelect.value;
    const provider = aiProvider.value;
    
    if (!code) return;

    // Show loading state
    docsOutput.style.display = 'none';
    loadingState.style.display = 'flex';

    try {
        let documentation;
        
        if (provider === 'local') {
            // Use local analysis (original method)
            await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing
            const analysis = analyzeCodeStructure(code, language);
            documentation = generateDocumentation(code, language, analysis);
        } else {
            // Use AI API
            const loadingText = loadingState.querySelector('p');
            loadingText.textContent = `Analyzing with ${provider.toUpperCase()}...`;
            
            switch (provider) {
                case 'openai':
                    documentation = await analyzeWithOpenAI(code, language);
                    break;
                case 'gemini':
                    documentation = await analyzeWithGemini(code, language);
                    break;
                case 'claude':
                    documentation = await analyzeWithClaude(code, language);
                    break;
                default:
                    throw new Error('Invalid AI provider selected');
            }
        }
        
        // Display results
        docsOutput.innerHTML = `<pre class="whitespace-pre-wrap text-sm">${documentation}</pre>`;
        
        // Enable action buttons
        copyDocs.disabled = false;
        downloadDocs.disabled = false;
        
    } catch (error) {
        console.error('Documentation generation error:', error);
        
        // Show error with fallback option
        docsOutput.innerHTML = `
            <div class="text-red-500 dark:text-red-400 mb-4">
                <i data-lucide="alert-circle" class="w-5 h-5 inline mr-2"></i>
                Error with ${provider.toUpperCase()}: ${error.message}
            </div>
            <div class="text-gray-600 dark:text-gray-400 text-sm">
                <p>Falling back to local analysis...</p>
            </div>
        `;
        
        // Fallback to local analysis
        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            const analysis = analyzeCodeStructure(code, language);
            const fallbackDoc = generateDocumentation(code, language, analysis);
            
            docsOutput.innerHTML = `
                <div class="text-yellow-600 dark:text-yellow-400 mb-4 text-sm">
                    <i data-lucide="info" class="w-4 h-4 inline mr-2"></i>
                    Generated using local analysis (AI API unavailable)
                </div>
                <pre class="whitespace-pre-wrap text-sm">${fallbackDoc}</pre>
            `;
            
            copyDocs.disabled = false;
            downloadDocs.disabled = false;
        } catch (fallbackError) {
            docsOutput.innerHTML = `
                <div class="text-red-500 dark:text-red-400">
                    <i data-lucide="alert-circle" class="w-5 h-5 inline mr-2"></i>
                    Error generating documentation: ${fallbackError.message}
                </div>
            `;
        }
    } finally {
        // Hide loading state and reset text
        loadingState.style.display = 'none';
        docsOutput.style.display = 'block';
        const loadingText = loadingState.querySelector('p');
        loadingText.textContent = 'Analyzing your code...';
        lucide.createIcons();
    }
});

// Copy documentation
copyDocs.addEventListener('click', async () => {
    const text = docsOutput.textContent;
    try {
        await navigator.clipboard.writeText(text);
        
        // Show feedback
        const originalIcon = copyDocs.querySelector('i');
        originalIcon.setAttribute('data-lucide', 'check');
        lucide.createIcons();
        
        setTimeout(() => {
            originalIcon.setAttribute('data-lucide', 'copy');
            lucide.createIcons();
        }, 2000);
    } catch (error) {
        console.error('Failed to copy:', error);
    }
});

// Download documentation
downloadDocs.addEventListener('click', () => {
    const text = docsOutput.textContent;
    const blob = new Blob([text], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `documentation-${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
});

// Sample code examples
const sampleCodes = {
    javascript: `function calculateTotal(items) {
    let total = 0;
    for (const item of items) {
        total += item.price * item.quantity;
    }
    return total;
}

class ShoppingCart {
    constructor() {
        this.items = [];
    }
    
    addItem(item) {
        this.items.push(item);
    }
    
    getTotal() {
        return calculateTotal(this.items);
    }
}`,
    python: `def calculate_total(items):
    total = 0
    for item in items:
        total += item['price'] * item['quantity']
    return total

class ShoppingCart:
    def __init__(self):
        self.items = []
    
    def add_item(self, item):
        self.items.append(item)
    
    def get_total(self):
        return calculate_total(self.items)`,
    java: `public class ShoppingCart {
    private List<Item> items;
    
    public ShoppingCart() {
        this.items = new ArrayList<>();
    }
    
    public void addItem(Item item) {
        items.add(item);
    }
    
    public double calculateTotal() {
        double total = 0;
        for (Item item : items) {
            total += item.getPrice() * item.getQuantity();
        }
        return total;
    }
}`
};

// Add sample code button functionality
document.addEventListener('DOMContentLoaded', () => {
    // Add a sample code button
    const inputSection = document.querySelector('#codeInput').parentElement;
    const sampleButton = document.createElement('button');
    sampleButton.innerHTML = '<i data-lucide="code" class="w-4 h-4 mr-2"></i>Load Sample';
    sampleButton.className = 'px-4 py-2 text-sm bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors flex items-center';
    sampleButton.addEventListener('click', () => {
        const language = languageSelect.value;
        codeInput.value = sampleCodes[language] || sampleCodes.javascript;
        charCount.textContent = codeInput.value.length;
        generateDocs.disabled = false;
    });
    
    inputSection.querySelector('.flex.justify-between').insertBefore(sampleButton, generateDocs);
    lucide.createIcons();
});

// API Key Modal Management
apiKeyBtn.addEventListener('click', () => {
    // Load existing keys
    const keys = getApiKeys();
    openaiKey.value = keys.openai || '';
    geminiKey.value = keys.gemini || '';
    claudeKey.value = keys.claude || '';
    
    apiKeyModal.classList.remove('hidden');
});

closeModal.addEventListener('click', () => {
    apiKeyModal.classList.add('hidden');
});

cancelModal.addEventListener('click', () => {
    apiKeyModal.classList.add('hidden');
});

saveApiKeys.addEventListener('click', () => {
    // Save API keys
    if (openaiKey.value.trim()) {
        saveApiKey('openai', openaiKey.value.trim());
    }
    if (geminiKey.value.trim()) {
        saveApiKey('gemini', geminiKey.value.trim());
    }
    if (claudeKey.value.trim()) {
        saveApiKey('claude', claudeKey.value.trim());
    }
    
    // Show success feedback
    const originalText = saveApiKeys.textContent;
    saveApiKeys.textContent = 'Saved!';
    saveApiKeys.classList.add('bg-green-500');
    saveApiKeys.classList.remove('bg-blue-500');
    
    setTimeout(() => {
        saveApiKeys.textContent = originalText;
        saveApiKeys.classList.remove('bg-green-500');
        saveApiKeys.classList.add('bg-blue-500');
        apiKeyModal.classList.add('hidden');
    }, 1500);
});

// Close modal on outside click
apiKeyModal.addEventListener('click', (e) => {
    if (e.target === apiKeyModal) {
        apiKeyModal.classList.add('hidden');
    }
});

// Update AI provider selection behavior
aiProvider.addEventListener('change', () => {
    const provider = aiProvider.value;
    const keys = getApiKeys();
    
    // Check if API key is required and available
    if (provider !== 'local') {
        const hasKey = keys[provider];
        if (!hasKey) {
            // Show warning and suggest configuring API key
            const providerName = provider.charAt(0).toUpperCase() + provider.slice(1);
            alert(`${providerName} API key not configured. Click the key icon to set up your API keys.`);
        }
    }
});

// Initialize
generateDocs.disabled = true;
