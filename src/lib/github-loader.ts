import { GithubRepoLoader } from "@langchain/community/document_loaders/web/github";
import { Document } from "@langchain/core/documents";
import { generateEmbedding, summariseCode } from "./gemini";
import { db } from "~/server/db";
import { Octokit } from "octokit";

export const loadGithubRepo = async (repoUrl: string, githubToken?: string) => {
    try {
        const loader = new GithubRepoLoader(repoUrl, {
            accessToken: githubToken || process.env.GITHUB_ACCESS_TOKEN || '',
            branch: 'main',
            ignoreFiles: [
                'package-lock.json', 
                'yarn.lock', 
                'pnpm-lock.yaml', 
                'bun.lockb',
                '.gitignore',
                '.env',
                '.env.local',
                '.env.example',
                'README.md',
                'LICENSE',
                'CHANGELOG.md',
                'CONTRIBUTING.md',
                '*.lock',
                '*.log',
                '*.tmp',
                '*.cache',
                '*.min.js',
                '*.min.css',
                '*.map'
            ],
            ignorePaths: [
                '**/node_modules/**',
                '**/.git/**',
                '**/dist/**',
                '**/build/**',
                '**/.next/**',
                '**/coverage/**',
                '**/.nyc_output/**',
                '**/vendor/**',
                '**/target/**',
                '**/bin/**',
                '**/obj/**',
                '**/packages/**',
                '**/node_modules',
                '**/.git',
                '**/dist',
                '**/build',
                '**/.next',
                '**/coverage',
                '**/.nyc_output',
                '**/vendor',
                '**/target',
                '**/bin',
                '**/obj',
                '**/packages',
                'node_modules/**',
                '.git/**'
            ],
            recursive: true,
            unknown: 'warn',
            maxConcurrency: 5, // Increased concurrency for faster processing
        });
        
        console.log('Loading GitHub repository with exclusions...');
        const docs = await loader.load();
        console.log(`Loaded ${docs.length} documents from repository`);
        return docs;
    } catch (error) {
        console.error('Error loading GitHub repository:', error);
        throw new Error(`Failed to load repository: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

export const indexGithubRepo = async (projectId: string, repoUrl: string, githubToken?: string) => {
    try {
        console.log('Starting repository indexing...');
        
        const docs = await loadGithubRepo(repoUrl, githubToken);
        
        if (docs.length === 0) {
            console.log('No documents found to index');
            return;
        }
        
        console.log(`Generating embeddings for ${docs.length} documents...`);
        const allEmbeddings = await generateEmbeddings(docs);
        
        console.log(`Processing ${allEmbeddings.length} embeddings...`);
        let processed = 0;
        
        // Process embeddings in batches
        const batchSize = 5; // Increased batch size
        for (let i = 0; i < allEmbeddings.length; i += batchSize) {
            const batch = allEmbeddings.slice(i, i + batchSize);
            
            await Promise.allSettled(batch.map(async (embedding, batchIndex) => {
                const index = i + batchIndex;
                console.log(`Processing ${index + 1} of ${allEmbeddings.length}`);

                if (!embedding) return;

                try {
                    const sourceCodeEmbedding = await db.sourceCodeEmbedding.create({
                        data: {
                            summary: embedding.summary,
                            sourceCode: embedding.sourceCode,
                            fileName: embedding.fileName,
                            projectId,
                        }
                    });
                    
                    await db.$executeRaw`
                    UPDATE "SourceCodeEmbedding"
                    SET "summaryEmbedding" = ${embedding.embedding}::vector
                    WHERE "id" = ${sourceCodeEmbedding.id}
                    `;
                    
                    processed++;
                } catch (error) {
                    console.error(`Error processing embedding ${index}:`, error);
                }
            }));
        }
        
        console.log(`Successfully indexed ${processed} documents`);
    } catch (error) {
        console.error('Error indexing GitHub repository:', error);
        throw error;
    }
}

export const generateEmbeddings = async (docs: Document[]) => {
    console.log("generating embeddings-------------------")
    return await Promise.all(docs.map(async (doc) => {
        const summary = await summariseCode(doc)
        const embedding = await generateEmbedding(summary)
        return {
            summary,
            embedding,
            sourceCode: JSON.parse(JSON.stringify(doc.pageContent)),
            fileName: doc.metadata.source,
        }
    }));
}

const getFileCount = async (path: string, octokit: Octokit, githubOwner: string, githubRepo: string, acc: number = 0, retryCount = 0) => {
    try {
        if (path.includes('node_modules') || path.includes('.git')) {
            console.log(`Skipping entire path: ${path}`);
            return acc;
        }



        const {data} = await octokit.rest.repos.getContent({
            owner: githubOwner,
            repo: githubRepo,
            path
        });
        
        console.log(`Checking file count for path: ${path}`);
        
        if(!Array.isArray(data) && data.type === 'file'){ 
            return acc + 1;
        }

        if(Array.isArray(data)){
            let fileCount = 0;
            const directories: string[] = []

            for(const item of data){
                if (item.type === 'dir') {
                    const dirName = item.name.toLowerCase();
                    if (dirName === 'node_modules' || 
                        dirName === '.git' || 
                        dirName === 'dist' || 
                        dirName === 'build' || 
                        dirName === '.next' || 
                        dirName === 'coverage' || 
                        dirName === '.nyc_output' ||
                        dirName === 'vendor' ||
                        dirName === 'target' ||
                        dirName === 'bin' ||
                        dirName === 'obj' ||
                        dirName === 'packages' ||
                        dirName === 'node_modules') { 
                        console.log(`Skipping directory: ${item.path}`);
                        continue;
                    }
                    directories.push(item.path)
                } else {
                    const fileName = item.name.toLowerCase();
                    if (fileName === 'package-lock.json' || 
                        fileName === 'yarn.lock' || 
                        fileName === 'pnpm-lock.yaml' || 
                        fileName === 'bun.lockb' ||
                        fileName === '.gitignore' ||
                        fileName === '.env' ||
                        fileName === '.env.local' ||
                        fileName === '.env.example' ||
                        fileName === 'readme.md' ||
                        fileName === 'license' ||
                        fileName === 'changelog.md' ||
                        fileName === 'contributing.md') {
                        console.log(`Skipping file: ${item.path}`);
                        continue;
                    }
                    fileCount++;
                }
            }

            if (directories.length > 0) {
                let totalDirectoryCount = 0;
                for (const directory of directories) {
                    const count = await getFileCount(directory, octokit, githubOwner, githubRepo, 0, 0);
                    totalDirectoryCount += count;
                }
                fileCount += totalDirectoryCount;
            }
            return acc + fileCount;
        }
        return acc;
    } catch (error) {
        console.error(`Error getting content for path ${path}:`, error);
        return acc;
    }
}
export const checkCredits = async (githubUrl: string, githubToken?: string) => {
    try {
        const octokit = new Octokit({auth: githubToken || process.env.GITHUB_ACCESS_TOKEN});
        
        const urlParts = githubUrl.split("/");
        const githubOwner = urlParts[3];
        const githubRepo = urlParts[4]?.split("?")[0]; 
        
        if(!githubOwner || !githubRepo) {
            console.error("Invalid GitHub URL:", githubUrl);
            throw new Error("Invalid GitHub URL format. Please use a valid GitHub repository URL.");
        }

        console.log(`Checking credits for: ${githubOwner}/${githubRepo}`);
        
        // First verify the repository exists and is accessible
        try {
            await octokit.rest.repos.get({
                owner: githubOwner,
                repo: githubRepo
            });
        } catch (error) {
            console.error("Repository not found or not accessible:", error);
            if (error instanceof Error && error.message.includes('Not Found')) {
                throw new Error(`Repository ${githubOwner}/${githubRepo} not found. Please check the URL and ensure the repository exists and is public.`);
            }
            if (error instanceof Error && error.message.includes('rate limit')) {
                throw new Error('GitHub API rate limit exceeded. Please wait a few minutes and try again, or provide a GitHub token for higher limits.');
            }
            throw new Error(`Repository ${githubOwner}/${githubRepo} not accessible. Please check the URL and ensure the repository is public or you have access to it.`);
        }

        const fileCount = await getFileCount('', octokit, githubOwner, githubRepo);
        console.log(`File count for ${githubOwner}/${githubRepo}: ${fileCount}`);
        return fileCount;
    } catch (error) {
        console.error("Error checking credits:", error);
        throw error;
    }
}