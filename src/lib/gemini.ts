import { GoogleGenerativeAI } from "@google/generative-ai";
import { Document } from "@langchain/core/documents";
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

// Cache for AI responses to avoid redundant API calls
const responseCache = new Map<string, string>();
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

const getCacheKey = (content: string, type: string): string => {
  return `${type}:${Buffer.from(content).toString('base64').substring(0, 50)}`;
};

const getCachedResponse = (key: string): string | null => {
  const cached = responseCache.get(key);
  if (cached) {
    const [response, timestamp] = JSON.parse(cached);
    if (Date.now() - timestamp < CACHE_TTL) {
      return response;
    }
    responseCache.delete(key);
  }
  return null;
};

const setCachedResponse = (key: string, response: string): void => {
  responseCache.set(key, JSON.stringify([response, Date.now()]));
};

export const aiSummariseCommit = async (diff: string): Promise<string> => {
  try {
    const cacheKey = getCacheKey(diff, 'commit');
    const cached = getCachedResponse(cacheKey);
    if (cached) return cached;

    const prompt = `You are an expert software engineer specializing in code review and documentation. Your task is to create a clear, concise summary of a git commit diff.

**Guidelines:**
- Focus on the **functional changes** and their impact
- Use present tense and active voice
- Be specific about what was changed, added, or removed
- Include file names when relevant (max 2-3 files)
- Keep each bullet point under 80 characters
- Prioritize user-facing changes over internal refactoring

**Git Diff Format Reminder:**
- Lines starting with \`+\` are additions
- Lines starting with \`-\` are deletions
- Lines without \`+\` or \`-\` are context lines

**Example Output:**
    \`\`\`
• Add user authentication with JWT tokens
• Implement password reset functionality
• Fix responsive design issues on mobile
• Update API rate limiting configuration
    \`\`\`

**Analyze this diff and provide a summary:**

${diff}`;

    const response = await model.generateContent(prompt);
    const result = response.response.text() || '';
    
    setCachedResponse(cacheKey, result);
    return result;
  } catch (error) {
    console.error("Error in aiSummariseCommit:", error);
    throw handleAPIError(error, "Gemini AI");
  }
};

export async function summariseCode(doc: Document): Promise<string> {
  try {
    const code = doc.pageContent.slice(0, 8000); // Reduced for better performance
    const cacheKey = getCacheKey(code + doc.metadata.source, 'code');
    const cached = getCachedResponse(cacheKey);
    if (cached) return cached;

    const prompt = `You are a senior software engineer mentoring a junior developer. Analyze this code file and provide a clear, educational summary.

**File:** ${doc.metadata.source}

**Your Response Should Include:**
1. **Purpose**: What does this file/component do?
2. **Key Functions**: What are the main functions/methods?
3. **Architecture**: How does it fit into the larger system?
4. **Important Patterns**: Any notable design patterns or conventions?

**Guidelines:**
- Be educational and clear
- Focus on the "why" not just the "what"
- Keep it under 150 words
- Use simple, non-technical language where possible
- Highlight any potential gotchas or important details

**Code to Analyze:**
    \`\`\`
${code}
    \`\`\`

Provide your analysis:`;

    const response = await model.generateContent(prompt);
    const result = response.response.text() || '';
    
    setCachedResponse(cacheKey, result);
    return result;
  } catch (error) {
    console.error("Error in summariseCode:", error);
    return "Unable to analyze this code file at the moment.";
  }
}

export async function generateEmbedding(summary: string): Promise<number[]> {
  try {
    const embeddingModel = genAI.getGenerativeModel({
      model: "text-embedding-004",
    });
    
    const result = await embeddingModel.embedContent(summary);
    return result.embedding.values;
  } catch (error) {
    console.error("Error in generateEmbedding:", error);
    throw handleAPIError(error, "Gemini Embedding");
  }
}

// Enhanced AI response for Q&A
export async function answerQuestion(
  question: string, 
  context: string, 
  codeSnippets: string[] = []
): Promise<string> {
  try {
    const cacheKey = getCacheKey(question + context, 'qa');
    const cached = getCachedResponse(cacheKey);
    if (cached) return cached;

    const codeContext = codeSnippets.length > 0 
      ? `\n\n**Relevant Code Snippets:**\n${codeSnippets.map((snippet, i) => `\`\`\`\n${snippet}\n\`\`\``).join('\n\n')}`
      : '';

    const prompt = `You are an expert software engineer helping a developer understand their codebase. Answer the following question based on the provided context.

**Question:** ${question}

**Context:** ${context}${codeContext}

**Guidelines:**
- Provide clear, actionable answers
- Reference specific code when relevant
- Explain the reasoning behind your answer
- If the question is unclear, ask for clarification
- If you don't have enough context, say so
- Be concise but thorough
- Use code examples when helpful

**Your Answer:**`;

    const response = await model.generateContent(prompt);
    const result = response.response.text() || '';
    
    setCachedResponse(cacheKey, result);
    return result;
      } catch (error) {
    console.error("Error in answerQuestion:", error);
    throw handleAPIError(error, "Gemini Q&A");
  }
}

// Meeting transcription analysis
export async function analyzeMeetingTranscription(
  transcription: string,
  issues: string[] = []
): Promise<{ summary: string; actionItems: string[]; decisions: string[] }> {
  try {
    const prompt = `You are an expert project manager analyzing a meeting transcription. Extract key information and provide actionable insights.

**Transcription:**
${transcription}

**Issues Discussed:**
${issues.length > 0 ? issues.join('\n') : 'None specifically mentioned'}

**Please provide:**

1. **Meeting Summary** (2-3 sentences):
   - What was the main purpose of this meeting?
   - What were the key outcomes?

2. **Action Items** (bullet points):
   - What needs to be done?
   - Who is responsible?
   - What are the deadlines?

3. **Decisions Made** (bullet points):
   - What decisions were reached?
   - What are the implications?

**Format your response as JSON:**
\`\`\`json
{
  "summary": "Brief meeting summary",
  "actionItems": ["Action item 1", "Action item 2"],
  "decisions": ["Decision 1", "Decision 2"]
}
\`\`\``;

    const response = await model.generateContent(prompt);
    const result = response.response.text() || '';
    
    try {
      // Extract JSON from response
      const jsonMatch = result.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch && jsonMatch[1]) {
        return JSON.parse(jsonMatch[1]);
      }
      
      // Fallback parsing
      return {
        summary: result.split('\n')[0] || "Meeting analyzed",
        actionItems: result.includes('Action') ? ["Review action items in transcription"] : [],
        decisions: result.includes('Decision') ? ["Review decisions in transcription"] : []
      };
    } catch (parseError) {
      console.error("Error parsing AI response:", parseError);
      return {
        summary: "Meeting transcription analyzed",
        actionItems: ["Review transcription for action items"],
        decisions: ["Review transcription for decisions"]
      };
    }
  } catch (error) {
    console.error("Error in analyzeMeetingTranscription:", error);
    throw handleAPIError(error, "Gemini Meeting Analysis");
  }
}

// Performance monitoring
export const getAICacheStats = () => {
  const now = Date.now();
  let validEntries = 0;
  let expiredEntries = 0;
  
  responseCache.forEach((value, key) => {
    const [, timestamp] = JSON.parse(value);
    if (now - timestamp < CACHE_TTL) {
      validEntries++;
    } else {
      expiredEntries++;
    }
  });
  
  return {
    totalEntries: responseCache.size,
    validEntries,
    expiredEntries,
    cacheSize: JSON.stringify(responseCache).length
  };
};

// Clean up expired cache entries
export const cleanupCache = () => {
  const now = Date.now();
  responseCache.forEach((value, key) => {
    const [, timestamp] = JSON.parse(value);
    if (now - timestamp >= CACHE_TTL) {
      responseCache.delete(key);
    }
  });
};

// Run cleanup every hour
setInterval(cleanupCache, 60 * 60 * 1000);
