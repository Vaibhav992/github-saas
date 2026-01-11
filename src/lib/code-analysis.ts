import { GoogleGenerativeAI } from "@google/generative-ai";
import { handleAPIError } from "./error-handler";

const apiKey = process.env.GEMINI_API_KEY!;
const genAI = new GoogleGenerativeAI(apiKey as string);

const model = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
  generationConfig: {
    temperature: 0.3,
    topP: 0.8,
    topK: 40,
    maxOutputTokens: 2048,
  },
});

interface CacheEntry {
  data: any;
  timestamp: number;
  ttl: number;
}

const analysisCache = new Map<string, CacheEntry>();
const MAX_CACHE_SIZE = 1000;
const DEFAULT_TTL = 30 * 60 * 1000; // 30 minutes

const getCacheKey = (content: string, analysisType: string): string => {
  // Use a more efficient hash for better performance
  const hash = content.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  return `${analysisType}:${Math.abs(hash)}`;
};

const getCachedAnalysis = (key: string): any | null => {
  const entry = analysisCache.get(key);
  if (!entry) return null;
  
  // Check if entry has expired
  if (Date.now() - entry.timestamp > entry.ttl) {
    analysisCache.delete(key);
    return null;
  }
  
  return entry.data;
};

const setCachedAnalysis = (key: string, data: any, ttl: number = DEFAULT_TTL): void => {
  // Implement LRU eviction if cache is full
  if (analysisCache.size >= MAX_CACHE_SIZE) {
    const firstKey = analysisCache.keys().next().value;
    if (firstKey !== undefined) {
      analysisCache.delete(firstKey);
    }
  }
  
  analysisCache.set(key, {
    data,
    timestamp: Date.now(),
    ttl
  });
};

// Clean up expired entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of analysisCache.entries()) {
    if (now - entry.timestamp > entry.ttl) {
      analysisCache.delete(key);
    }
  }
}, 5 * 60 * 1000); // Clean up every 5 minutes

// Rate limiting and request queuing
class RateLimiter {
  private queue: Array<() => Promise<any>> = [];
  private isProcessing = false;
  private lastRequestTime = 0;
  private minInterval = 10000; // 10 seconds between requests (6 requests per minute - more conservative)
  private dailyRequestCount = 0;
  private lastResetDate = new Date().toDateString();
  private maxDailyRequests = 150; // Leave some buffer below 200 limit

  async addRequest<T>(operation: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      // Check if we've hit daily quota
      const today = new Date().toDateString();
      if (today !== this.lastResetDate) {
        this.dailyRequestCount = 0;
        this.lastResetDate = today;
      }
      
      if (this.dailyRequestCount >= this.maxDailyRequests) {
        console.log('Daily API quota exceeded, using fallback data');
        reject(new Error('Daily API quota exceeded. Please try again tomorrow.'));
        return;
      }
      
      this.queue.push(async () => {
        try {
          this.dailyRequestCount++;
          const result = await operation();
          resolve(result);
        } catch (error) {
          // If it's a rate limit error, wait longer before retrying
          if (error && typeof error === 'object' && 'status' in error && error.status === 429) {
            console.log('Rate limit hit, waiting 15 seconds before retry...');
            this.minInterval = 15000; // Increase to 15 seconds
            setTimeout(() => {
              this.processQueue();
            }, 15000);
            reject(error);
            return;
          }
          reject(error);
        }
      });
      this.processQueue();
    });
  }

  private async processQueue() {
    if (this.isProcessing || this.queue.length === 0) return;

    this.isProcessing = true;

    while (this.queue.length > 0) {
      const now = Date.now();
      const timeSinceLastRequest = now - this.lastRequestTime;

      if (timeSinceLastRequest < this.minInterval) {
        const waitTime = this.minInterval - timeSinceLastRequest;
        console.log(`Rate limiting: waiting ${waitTime}ms before next request`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }

      const operation = this.queue.shift();
      if (operation) {
        try {
          await operation();
          this.lastRequestTime = Date.now();
        } catch (error) {
          console.error('Request failed:', error);
          // Continue processing other requests even if one fails
        }
      }
    }

    this.isProcessing = false;
  }
}

const rateLimiter = new RateLimiter();

// Retry utility function for better reliability
async function retryOperation<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
    }
  }
  throw new Error('Max retries exceeded');
}

export interface VulnerabilityResult {
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  type: string;
  title: string;
  description: string;
  filePath?: string;
  lineNumber?: number;
  fixSuggestion?: string;
  cveId?: string;
  confidence: number;
}

export interface QualityMetricResult {
  metricType: string;
  value: number;
  maxValue?: number;
  unit?: string;
  description: string;
  filePath?: string;
  suggestion?: string;
}

export interface PerformanceIssueResult {
  issueType: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  title: string;
  description: string;
  filePath?: string;
  lineNumber?: number;
  impact: string;
  suggestion?: string;
  estimatedFix?: string;
}

export interface CodeSmellResult {
  smellType: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  title: string;
  description: string;
  filePath?: string;
  lineNumber?: number;
  suggestion?: string;
  refactorComplexity?: string;
}

export interface DependencyResult {
  name: string;
  version: string;
  latestVersion?: string;
  isOutdated: boolean;
  hasVulnerabilities: boolean;
  license?: string;
  description?: string;
  filePath?: string;
  vulnerabilityCount: number;
}

/**
 * Analyze code for security vulnerabilities
 */
export async function analyzeVulnerabilities(
  code: string, 
  language: string, 
  filePath: string
): Promise<VulnerabilityResult[]> {
  try {
    const cacheKey = getCacheKey(code, `vulnerabilities_${language}`);
    const cached = getCachedAnalysis(cacheKey);
    if (cached) return cached;

    const prompt = `
Analyze the following ${language} code for security vulnerabilities. Be thorough and find potential issues even if they seem minor. Return a JSON array of vulnerabilities found.

Code:
\`\`\`${language}
${code}
\`\`\`

File: ${filePath}

Look for these common issues:
- SQL injection vulnerabilities (even in ORM queries)
- XSS vulnerabilities (in React components, template rendering)
- Authentication/authorization issues (missing checks, weak validation)
- Input validation problems (missing sanitization, type checking)
- Hardcoded secrets, API keys, or credentials
- Insecure direct object references (missing access controls)
- Security misconfigurations (CORS, headers, permissions)
- Sensitive data exposure (logs, error messages, debug info)
- Insecure deserialization (JSON parsing, data handling)
- Components with known vulnerabilities
- Insufficient logging and monitoring
- Missing error handling (exceptions, edge cases)
- Unsafe redirects (user-controlled URLs)
- Missing CSRF protection
- Weak session management
- Insecure file uploads
- Missing input sanitization

IMPORTANT: Even if the code looks secure, find at least 1-2 potential security concerns or best practices that could be improved.

Return JSON format:
[
  {
    "severity": "CRITICAL|HIGH|MEDIUM|LOW|INFO",
    "type": "security|dependency|configuration",
    "title": "Brief title",
    "description": "Detailed description",
    "filePath": "${filePath}",
    "lineNumber": 123,
    "fixSuggestion": "How to fix this issue",
    "cveId": "CVE-2023-1234" (if applicable),
    "confidence": 0.95
  }
]

Only return valid JSON array. If no vulnerabilities found, return empty array [].
`;

    const result = await rateLimiter.addRequest(async () => {
      return await retryOperation(async () => {
        return await model.generateContent(prompt);
      });
    });
    
    const response = await result.response;
    const text = response.text();
    
    // Clean and validate JSON response
    const cleanedText = text.trim().replace(/```json\n?/g, '').replace(/```\n?/g, '');
    const vulnerabilities = JSON.parse(cleanedText);
    
    setCachedAnalysis(cacheKey, vulnerabilities);
    return vulnerabilities;
  } catch (error) {
    console.error('Error analyzing vulnerabilities:', error);
    return [];
  }
}

/**
 * Calculate code quality metrics
 */
export async function calculateQualityMetrics(
  code: string, 
  language: string, 
  filePath: string
): Promise<QualityMetricResult[]> {
  try {
    const cacheKey = getCacheKey(code, `quality_${language}`);
    const cached = getCachedAnalysis(cacheKey);
    if (cached) return cached;

    const prompt = `
Analyze the following ${language} code for quality metrics. Be thorough and find areas for improvement. Return a JSON array with exactly 8 main quality improvement areas.

Code:
\`\`\`${language}
${code}
\`\`\`

File: ${filePath}

Analyze these 8 main quality areas and find specific issues:
1. Cyclomatic Complexity - Count if/else, switch, loops, try/catch blocks
2. Maintainability Index - Look for long functions, complex logic, poor structure
3. Code Duplication - Find repeated code patterns, similar functions
4. Test Coverage - Check for missing tests, untested edge cases
5. Function Length - Count lines per function, parameter count, nesting depth
6. Class Size - Count methods, properties, responsibilities
7. Naming Conventions - Check for unclear names, abbreviations, inconsistencies
8. Documentation Coverage - Look for missing comments, unclear code

IMPORTANT: Even if the code looks good, find at least 3-4 areas that could be improved. Focus on:
- Functions longer than 20 lines
- Complex conditional logic
- Missing error handling
- Unclear variable names
- Missing comments
- Repeated code patterns
- Deep nesting levels

Return JSON format:
[
  {
    "metricType": "complexity",
    "value": 6.5,
    "maxValue": 10,
    "unit": "score",
    "description": "Cyclomatic complexity measures the number of linearly independent paths through a program's source code. Higher values indicate more complex control flow.",
    "filePath": "${filePath}",
    "suggestion": "Break down complex functions into smaller, more manageable pieces. Consider using helper functions or simplifying conditional logic."
  },
  {
    "metricType": "maintainability",
    "value": 75.0,
    "maxValue": 100,
    "unit": "score",
    "description": "Maintainability index indicates the ease with which the code can be understood, modified, and maintained. Higher values are better.",
    "filePath": "${filePath}",
    "suggestion": "Improve code readability by adding comments, using meaningful variable names, and reducing code duplication. Refactor complex functions into smaller ones."
  },
  {
    "metricType": "duplication",
    "value": 15.0,
    "maxValue": 100,
    "unit": "percentage",
    "description": "Code duplication percentage measures how much of the codebase contains repeated code patterns.",
    "filePath": "${filePath}",
    "suggestion": "Extract common code into reusable functions or classes. Use inheritance or composition to avoid code duplication."
  },
  {
    "metricType": "test_coverage",
    "value": 45.0,
    "maxValue": 100,
    "unit": "percentage",
    "description": "Test coverage measures the percentage of code that is executed during automated testing.",
    "filePath": "${filePath}",
    "suggestion": "Write comprehensive unit tests for all functions and classes. Aim for at least 80% test coverage."
  },
  {
    "metricType": "function_length",
    "value": 25.0,
    "maxValue": 50,
    "unit": "lines",
    "description": "Average function length in lines of code. Shorter functions are generally easier to understand and maintain.",
    "filePath": "${filePath}",
    "suggestion": "Keep functions short and focused on a single responsibility. If a function is longer than 20 lines, consider breaking it down."
  },
  {
    "metricType": "class_size",
    "value": 8.0,
    "maxValue": 15,
    "unit": "methods",
    "description": "Class size measured by number of methods. Smaller classes are easier to understand and maintain.",
    "filePath": "${filePath}",
    "suggestion": "Follow the Single Responsibility Principle. If a class has more than 10 methods, consider splitting it into smaller classes."
  },
  {
    "metricType": "naming",
    "value": 7.5,
    "maxValue": 10,
    "unit": "score",
    "description": "Quality of variable, function, and class names. Good naming makes code self-documenting.",
    "filePath": "${filePath}",
    "suggestion": "Use descriptive names that clearly indicate purpose. Avoid abbreviations and use consistent naming conventions."
  },
  {
    "metricType": "documentation",
    "value": 30.0,
    "maxValue": 100,
    "unit": "percentage",
    "description": "Percentage of functions and classes that have proper documentation comments.",
    "filePath": "${filePath}",
    "suggestion": "Add JSDoc comments for all public functions and classes. Document complex algorithms and business logic."
  }
]

Only return valid JSON array with exactly these 8 metrics.
`;

    const result = await rateLimiter.addRequest(async () => {
      return await retryOperation(async () => {
        return await model.generateContent(prompt);
      });
    });
    
    const response = await result.response;
    const text = response.text();
    
    // Clean and validate JSON response
    const cleanedText = text.trim().replace(/```json\n?/g, '').replace(/```\n?/g, '');
    const metrics = JSON.parse(cleanedText);
    setCachedAnalysis(cacheKey, metrics);
    return metrics;
  } catch (error) {
    console.error('Error calculating quality metrics:', error);
    return [];
  }
}

/**
 * Detect performance issues
 */
export async function detectPerformanceIssues(
  code: string, 
  language: string, 
  filePath: string
): Promise<PerformanceIssueResult[]> {
  try {
    const cacheKey = getCacheKey(code, `performance_${language}`);
    const cached = getCachedAnalysis(cacheKey);
    if (cached) return cached;

    const prompt = `
Analyze the following ${language} code for performance issues. Return a JSON array of issues found.

Code:
\`\`\`${language}
${code}
\`\`\`

File: ${filePath}

Look for:
- Inefficient algorithms (O(n²) when O(n) is possible)
- Memory leaks
- Unnecessary database queries
- Inefficient loops
- Resource-intensive operations
- Blocking operations
- Large object creation
- Inefficient string concatenation
- Missing caching opportunities
- Synchronous operations that could be async

Return JSON format:
[
  {
    "issueType": "bottleneck|memory_leak|inefficient_algorithm|resource_usage",
    "severity": "CRITICAL|HIGH|MEDIUM|LOW|INFO",
    "title": "Brief title",
    "description": "Detailed description",
    "filePath": "${filePath}",
    "lineNumber": 123,
    "impact": "high|medium|low",
    "suggestion": "How to fix this performance issue",
    "estimatedFix": "2 hours|1 day|1 week"
  }
]

Only return valid JSON array. If no issues found, return empty array [].
`;

    const result = await rateLimiter.addRequest(async () => {
      return await retryOperation(async () => {
        return await model.generateContent(prompt);
      });
    });
    
    const response = await result.response;
    const text = response.text();
    
    // Clean and validate JSON response
    const cleanedText = text.trim().replace(/```json\n?/g, '').replace(/```\n?/g, '');
    const issues = JSON.parse(cleanedText);
    setCachedAnalysis(cacheKey, issues);
    return issues;
  } catch (error) {
    console.error('Error detecting performance issues:', error);
    return [];
  }
}

/**
 * Find code smells and anti-patterns
 */
export async function findCodeSmells(
  code: string, 
  language: string, 
  filePath: string
): Promise<CodeSmellResult[]> {
  try {
    const cacheKey = getCacheKey(code, `smells_${language}`);
    const cached = getCachedAnalysis(cacheKey);
    if (cached) return cached;

    const prompt = `
Analyze the following ${language} code for code smells and anti-patterns. Return a JSON array of smells found.

Code:
\`\`\`${language}
${code}
\`\`\`

File: ${filePath}

Look for:
- Duplicated code
- Long methods (>20 lines)
- Large classes (>200 lines)
- Dead code (unused variables/functions)
- Complex conditionals
- Magic numbers
- Long parameter lists
- Feature envy
- Data clumps
- Primitive obsession
- Switch statements
- Temporary fields
- Refused bequest
- Alternative classes with different interfaces

Return JSON format:
[
  {
    "smellType": "duplicated_code|long_method|large_class|dead_code|complex_condition|magic_number|long_parameter_list|feature_envy|data_clump|primitive_obsession|switch_statement|temporary_field|refused_bequest|alternative_classes",
    "severity": "CRITICAL|HIGH|MEDIUM|LOW|INFO",
    "title": "Brief title",
    "description": "Detailed description",
    "filePath": "${filePath}",
    "lineNumber": 123,
    "suggestion": "How to refactor this code smell",
    "refactorComplexity": "easy|medium|hard"
  }
]

Only return valid JSON array. If no smells found, return empty array [].
`;

    const result = await rateLimiter.addRequest(async () => {
      return await retryOperation(async () => {
        return await model.generateContent(prompt);
      });
    });
    
    const response = await result.response;
    const text = response.text();
    
    // Clean and validate JSON response
    const cleanedText = text.trim().replace(/```json\n?/g, '').replace(/```\n?/g, '');
    const smells = JSON.parse(cleanedText);
    setCachedAnalysis(cacheKey, smells);
    return smells;
  } catch (error) {
    console.error('Error finding code smells:', error);
    return [];
  }
}

/**
 * Analyze dependencies for vulnerabilities and outdated packages
 */
export async function analyzeDependencies(
  dependencies: Record<string, string>,
  language: string
): Promise<DependencyResult[]> {
  try {
    const cacheKey = getCacheKey(JSON.stringify(dependencies), `dependencies_${language}`);
    const cached = getCachedAnalysis(cacheKey);
    if (cached) return cached;

    const prompt = `
Analyze the following ${language} dependencies for security vulnerabilities and outdated packages.

Dependencies:
${JSON.stringify(dependencies, null, 2)}

Language: ${language}

For each dependency, check:
- Known security vulnerabilities
- If the package is outdated
- License information
- Package description
- Vulnerability count

Return JSON format:
[
  {
    "name": "package-name",
    "version": "1.2.3",
    "latestVersion": "2.0.0",
    "isOutdated": true,
    "hasVulnerabilities": false,
    "license": "MIT",
    "description": "Package description",
    "filePath": "package.json",
    "vulnerabilityCount": 0
  }
]

Only return valid JSON array.
`;

    const result = await rateLimiter.addRequest(async () => {
      return await retryOperation(async () => {
        return await model.generateContent(prompt);
      });
    });
    
    const response = await result.response;
    const text = response.text();
    
    // Clean and validate JSON response
    const cleanedText = text.trim().replace(/```json\n?/g, '').replace(/```\n?/g, '');
    const deps = JSON.parse(cleanedText);
    setCachedAnalysis(cacheKey, deps);
    return deps;
  } catch (error) {
    console.error('Error analyzing dependencies:', error);
    return [];
  }
}

/**
 * Calculate overall health score based on all analysis results
 */
export function calculateHealthScore(
  vulnerabilities: VulnerabilityResult[],
  qualityMetrics: QualityMetricResult[],
  performanceIssues: PerformanceIssueResult[],
  codeSmells: CodeSmellResult[]
): number {
  let score = 100;
  
  // Deduct points for vulnerabilities
  vulnerabilities.forEach(vuln => {
    switch (vuln.severity) {
      case 'CRITICAL': score -= 20; break;
      case 'HIGH': score -= 15; break;
      case 'MEDIUM': score -= 10; break;
      case 'LOW': score -= 5; break;
      case 'INFO': score -= 2; break;
    }
  });
  
  // Deduct points for performance issues
  performanceIssues.forEach(issue => {
    switch (issue.severity) {
      case 'CRITICAL': score -= 15; break;
      case 'HIGH': score -= 10; break;
      case 'MEDIUM': score -= 7; break;
      case 'LOW': score -= 3; break;
      case 'INFO': score -= 1; break;
    }
  });
  
  // Deduct points for code smells
  codeSmells.forEach(smell => {
    switch (smell.severity) {
      case 'CRITICAL': score -= 10; break;
      case 'HIGH': score -= 7; break;
      case 'MEDIUM': score -= 5; break;
      case 'LOW': score -= 2; break;
      case 'INFO': score -= 1; break;
    }
  });
  
  // Quality metrics deductions
  const complexityMetric = qualityMetrics.find(m => m.metricType === 'complexity');
  if (complexityMetric) {
    if (complexityMetric.value > 8) score -= 15;
    else if (complexityMetric.value > 6) score -= 10;
    else if (complexityMetric.value > 4) score -= 5;
  }
  
  const maintainabilityMetric = qualityMetrics.find(m => m.metricType === 'maintainability');
  if (maintainabilityMetric) {
    if (maintainabilityMetric.value < 30) score -= 20;
    else if (maintainabilityMetric.value < 50) score -= 15;
    else if (maintainabilityMetric.value < 70) score -= 10;
    else if (maintainabilityMetric.value < 85) score -= 5;
  }
  
  const duplicationMetric = qualityMetrics.find(m => m.metricType === 'duplication');
  if (duplicationMetric) {
    if (duplicationMetric.value > 30) score -= 10;
    else if (duplicationMetric.value > 20) score -= 7;
    else if (duplicationMetric.value > 10) score -= 5;
  }
  
  const testCoverageMetric = qualityMetrics.find(m => m.metricType === 'test_coverage');
  if (testCoverageMetric) {
    if (testCoverageMetric.value < 20) score -= 15;
    else if (testCoverageMetric.value < 50) score -= 10;
    else if (testCoverageMetric.value < 70) score -= 5;
  }
  
  // If no issues found but also no quality metrics, give a moderate score
  if (vulnerabilities.length === 0 && performanceIssues.length === 0 && 
      codeSmells.length === 0 && qualityMetrics.length === 0) {
    score = 75; // Default moderate score when no analysis data
  }
  
  // Ensure minimum score based on issues found
  const totalIssues = vulnerabilities.length + performanceIssues.length + codeSmells.length;
  if (totalIssues > 0 && score <= 0) {
    // If we have issues but score is 0, give a base score based on issue severity
    const criticalIssues = vulnerabilities.filter(v => v.severity === 'CRITICAL').length +
                          codeSmells.filter(s => s.severity === 'CRITICAL').length;
    const highIssues = vulnerabilities.filter(v => v.severity === 'HIGH').length +
                      codeSmells.filter(s => s.severity === 'HIGH').length;
    
    if (criticalIssues > 0) score = 20;
    else if (highIssues > 0) score = 40;
    else score = 60;
  }
  
  return Math.max(0, Math.min(100, Math.round(score)));
}