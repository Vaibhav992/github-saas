"use server"

import { streamText } from "ai"
import {createStreamableValue} from "ai/rsc"
import {createGoogleGenerativeAI} from "@ai-sdk/google"
import { generateEmbedding } from "~/lib/gemini"
import { db } from "~/server/db"

const google = createGoogleGenerativeAI({
    apiKey: process.env.GEMINI_API_KEY,
})

export async function askQuestion(question: string, projectId: string) {
    const stream = createStreamableValue("")
    
    try {
        if (!question?.trim()) {
            stream.update("Please provide a valid question.")
            stream.done()
            return {
                output: stream.value,
                filesRefrences: []
            }
        }

        if (!projectId) {
            stream.update("Project ID is required.")
            stream.done()
            return {
                output: stream.value,
                filesRefrences: []
            }
        }

        console.log("Processing question:", question, "for project:", projectId)

        const queryVector = await generateEmbedding(question)
        const vectorQuery = `[${queryVector.join(",")}]`

        const result = await db.$queryRaw`
            SELECT "fileName", "sourceCode", "summary",
            1-("summaryEmbedding" <=> ${vectorQuery}::vector) AS "similarity"
            FROM "SourceCodeEmbedding"
            WHERE 1-("summaryEmbedding" <=> ${vectorQuery}::vector) > 0.3
            AND "projectId" = ${projectId}
            ORDER BY "similarity" DESC 
            LIMIT 5
        ` as {
            fileName: string 
            sourceCode: string
            summary: string
        }[]

        console.log(`Found ${result.length} relevant files`)

        let context = ""
        for (const doc of result){
            context += `source: ${doc.fileName}\n code content: ${doc.sourceCode}\n summary of file: ${doc.summary} \n\n `
        }

        if (result.length === 0) {
            const totalFiles = await db.sourceCodeEmbedding.count({
                where: { projectId }
            });
            
            if (totalFiles === 0) {
                stream.update("**Repository Indexing in Progress**\n\nYour repository is currently being indexed. This process can take a few minutes depending on the size of your codebase.\n\n**What's happening:**\n- Victoria AI is analyzing your code files\n- Creating embeddings for better search\n- Processing code structure and documentation\n\n**Please wait 2-3 minutes** and try your question again. The indexing will complete automatically in the background.\n\nYou can also try asking a simpler question like:\n- \"What is this project about?\"\n- \"Show me the main files\"\n- \"What technology is used?\"")
            } else {
                stream.update("I couldn't find any relevant files in your codebase that match your question. This could be because:\n\n1. Your question is about something not present in the codebase\n2. The question is too specific or uses different terminology\n3. The files you're asking about haven't been indexed yet\n\n**Please try:**\n- Asking a more general question about the codebase\n- Using different keywords in your question\n- Waiting a few more minutes for indexing to complete\n\n**Example questions:**\n- \"What is this project about?\"\n- \"What technology stack is used?\"\n- \"Show me the main components\"")
            }
            stream.done()
            return {
                output: stream.value,
                filesRefrences: []
            }
        }

        Promise.resolve().then(async () => {
            try {
                console.log("Starting AI stream generation with context length:", context.length)
                
                if (!process.env.GEMINI_API_KEY) {
                    throw new Error("GEMINI_API_KEY is not set")
                }

                const {textStream} = await streamText({
                    model: google("gemini-2.0-flash"),
                    maxTokens: 4000, 
                    temperature: 0.7,
                    prompt: `You are Victoria AI, a helpful code assistant. Answer questions about the codebase clearly and concisely.
                    
CONTEXT:
${context}

QUESTION: ${question}

Instructions:
- Provide clear, step-by-step answers
- Include relevant code snippets when helpful
- Keep responses focused and practical
- If you don't have enough context, say so
- Use markdown formatting
- Be helpful but concise`,
                })

                console.log("Stream started, reading chunks...")
                let chunkCount = 0
                
                for await (const delta of textStream){
                    if (delta && typeof delta === 'string' && delta.length > 0) {
                        chunkCount++
                        stream.update(delta)
                    }
                }

                console.log(`Stream completed with ${chunkCount} chunks`)
                
                if (chunkCount === 0) {
                    stream.update("I couldn't generate a response. Please try rephrasing your question.")
                }
                
                stream.done()
            } catch (error) {
                console.error("Streaming error details:", error)
                console.error("Error stack:", error instanceof Error ? error.stack : 'No stack')
                const errorMessage = error instanceof Error 
                    ? `Sorry, I encountered an error: ${error.message}` 
                    : "Sorry, I encountered an error while processing your question. Please try again."
                stream.update(errorMessage)
                stream.done()
            }
        }).catch((error) => {
            console.error("Promise rejection error:", error)
            stream.update("Sorry, I encountered an error while processing your question. Please try again.")
            stream.done()
        })

        return {
            output: stream.value,
            filesRefrences: result
        }
    } catch (error) {
        console.error("Error in askQuestion:", error)
        const errorMessage = error instanceof Error 
            ? `Failed to process question: ${error.message}` 
            : "Failed to process question. Please try again."
        stream.update(errorMessage)
        stream.done()
        return {
            output: stream.value,
            filesRefrences: []
        }
    }
}