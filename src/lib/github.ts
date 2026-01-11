import { Octokit } from "octokit";
import { db } from "~/server/db";
import axios from "axios";
import { aiSummariseCommit } from "./gemini";

export const octokit = new Octokit({
  auth: process.env.GITHUB_ACCESS_TOKEN,
});

type Response ={
    commitHash: string
    commitMessage: string
    commitAuthorName: string
    commitAuthorAvatar: string
    commitDate: string
}

export const getCommitHashes = async (githubUrl: string): Promise<Response[]> => {
    const [owner, repo] = githubUrl.split("/").slice(-2);
    if (!owner || !repo) {
        throw new Error("Invalid github url");
    }
    const {data} = await octokit.rest.repos.listCommits({
        owner,
        repo,

    });
    
    const sortedCommits = data.sort((a:any, b:any) => new Date(b.commit.author.date).getTime() - new Date(a.commit.author.date).getTime()) as any;
    return sortedCommits.slice(0,10).map((commit: any) => ({
        commitHash: commit.sha as string,
        commitMessage: commit.commit.message ?? "",
        commitAuthorName: commit.commit?.author?.name ?? "",
        commitAuthorAvatar: commit.author?.avatar_url ?? "",
        commitDate: commit.commit?.author?.date ?? "",
    }));
};

export const pollCommits = async (prjectId: string) => {
    try {
        const {project, githubUrl} = await fetchProjectGithubUrl(prjectId);
        const commitHashes = await getCommitHashes(githubUrl);
        const unprocessedCommits = await filterUnprocessedCommits(prjectId, commitHashes);

        if (unprocessedCommits.length === 0) {
            console.log('No new commits to process');
            return { count: 0 };
        }

        console.log(`Processing ${unprocessedCommits.length} new commits...`);

        const summaryResponse = await Promise.allSettled(unprocessedCommits.map(async (commit) => {
            return summariseCommit(githubUrl, commit.commitHash);
        }));

        const summaries = summaryResponse.map((response) =>{
            if(response.status === "fulfilled"){
                return response.value as string;
            }
            return "";
        });

    
        let createdCount = 0;
        for (let i = 0; i < summaries.length; i++) {
            try {
                const commit = await db.commit.create({
                    data: {
                        projectId: prjectId,
                        commitHash: unprocessedCommits[i]!.commitHash,
                        commitMessage: unprocessedCommits[i]!.commitMessage,
                        commitAuthorName: unprocessedCommits[i]!.commitAuthorName,
                        commitAuthorAvatar: unprocessedCommits[i]!.commitAuthorAvatar,
                        commitDate: unprocessedCommits[i]!.commitDate,
                        summary: summaries[i] || ""
                    }
                });
                console.log(`Created commit: ${commit.commitHash}`);
                createdCount++;
            } catch (error) {
                if (error instanceof Error && error.message.includes('Unique constraint failed')) {
                    console.log(`Commit ${unprocessedCommits[i]!.commitHash} already exists, skipping...`);
                    continue;
                }
                console.error(`Error creating commit ${unprocessedCommits[i]!.commitHash}:`, error);
            }
        }
        
        console.log(`Successfully created ${createdCount} commits`);
        return { count: createdCount };
    } catch (error) {
        console.error('Error in pollCommits:', error);
        return { count: 0 };
    }
}; 

async function summariseCommit(githubUrl: string, commitHash: string) {
    const {data} = await axios.get(`${githubUrl}/commit/${commitHash}.diff`,{
        headers: {
            "Accept": "application/vnd.github.v3+json",
        },
    });
    const summary = await aiSummariseCommit(data);
    return summary ? summary : "No summary available";
}

async function fetchProjectGithubUrl(prjectId: string) {
    const project = await db.project.findUnique({
        where: {
            id: prjectId,
        },
        select: {
            repoUrl: true,
        }, 
    });
    if (!project?.repoUrl) {
        throw new Error("Project has no repo url");
    }
    return {
        project,
        githubUrl: project.repoUrl,
    };
}

async function filterUnprocessedCommits(prjectId: string, commitHashes: Response[]) {
    try {
        const processedCommits = await db.commit.findMany({
            where: {
                projectId: prjectId,
            },
            select: {
                commitHash: true,
            },
        });
        
        const processedHashes = new Set(processedCommits.map(c => c.commitHash as string));
        const unprocessedCommits = commitHashes.filter((commit) => !processedHashes.has(commit.commitHash));
        
        console.log(`Found ${commitHashes.length} total commits, ${processedCommits.length} already processed, ${unprocessedCommits.length} new commits`);
        return unprocessedCommits;
    } catch (error) {
        console.error('Error filtering unprocessed commits:', error);
        return commitHashes;
    }
}
