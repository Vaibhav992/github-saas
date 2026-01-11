import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";
import { pollCommits } from "~/lib/github";
import { checkCredits, indexGithubRepo } from "~/lib/github-loader";

export const projectRouter = createTRPCRouter({

    createProject: protectedProcedure.input(z.object({
        name: z.string(),
        repoUrl: z.string(),
        gitHubToken: z.string().optional(),
    })).mutation(async ({ctx, input}) => {
        try {
            const {name, repoUrl, gitHubToken}= input;

            const user = await ctx.db.user.findUnique({
                where:{
                    id: ctx.user.userId!
                },
                select:{
                    credits: true
                }
            })

            if(!user){
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: "User not found"
                });
            }
            
            const currentCredit = user.credits || 0;
            const fileCount = await checkCredits(repoUrl, gitHubToken);
            
            if (fileCount > currentCredit) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: `Insufficient credits. You need ${fileCount} credits but have ${currentCredit} credits.`
                });
            }

            const project = await ctx.db.project.create({
                data: {
                    name,
                    repoUrl,
                    gitHubToken,
                    userToProjects:{
                        create:{
                            userId: ctx.user.userId!,
                        }
                    }
                },
            });
            
            // Start indexing in background with better error handling
            Promise.allSettled([
                pollCommits(project.id).catch(err => {
                    console.error("Commit polling failed:", err);
                    return { count: 0 };
                }),
                indexGithubRepo(project.id, repoUrl, gitHubToken).catch(err => {
                    console.error("Repository indexing failed:", err);
                })
            ]).then(results => {
                console.log("Background indexing completed:", results);
            });
            
            // Deduct credits
            await ctx.db.user.update({
                where:{id: ctx.user.userId!}, 
                data:{credits: { decrement: fileCount}}
            });
            
            return project;
        } catch (error) {
            console.error("Error creating project:", error);
            if (error instanceof TRPCError) {
                throw error;
            }
            
            // Provide more specific error messages
            if (error instanceof Error) {
                if (error.message.includes('not found')) {
                    throw new TRPCError({
                        code: 'NOT_FOUND',
                        message: error.message
                    });
                }
                if (error.message.includes('rate limit')) {
                    throw new TRPCError({
                        code: 'TOO_MANY_REQUESTS',
                        message: error.message
                    });
                }
                if (error.message.includes('Invalid GitHub URL')) {
                    throw new TRPCError({
                        code: 'BAD_REQUEST',
                        message: error.message
                    });
                }
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: error.message
                });
            }
            
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Failed to create project'
            });
        }
    }),
    getProjects: protectedProcedure.query(async ({ctx}) => {
        // Check if user is authenticated
        if (!ctx.user?.userId) {
            throw new TRPCError({
                code: 'UNAUTHORIZED',
                message: 'User not authenticated'
            });
        }
        
        return await ctx.db.project.findMany({
            where: {
                userToProjects: {some: {userId: ctx.user.userId}},
                deletedAt: null,
            },
        });
    }),
    getCommits: protectedProcedure.input(z.object({
        projectId: z.string(),
    })).query(async ({ctx, input}) => {
        const {projectId} = input;

        console.log(`polling commits for project ${projectId}`);

        pollCommits(projectId)
            .then(() => {
                console.log(`Successfully polled commits for project ${projectId}`);
            })
            .catch((error) => {
                console.error(`Error polling commits for project ${projectId}`, error);
            });

        return await ctx.db.commit.findMany({
            where: {projectId},
        });
    }),

    saveAnswer: protectedProcedure.input(z.object({
        projectId: z.string(),
        question: z.string(),
        answer: z.string(),
        filesRefrences:z.any()
    })).mutation(async ({ctx, input}) => {
        return await ctx.db.question.create({
            data:{
                answer: input.answer,
                filesRefrences:input.filesRefrences,
                projectId: input.projectId,
                question: input.question,
                userId: ctx.user.userId!,
            }
        })
    }),
    
    getQuestions: protectedProcedure.input(z.object({
        projectId: z.string(),
    })).query(async ({ctx, input}) => {
        return await ctx.db.question.findMany({
            where: {projectId: input.projectId},
            include:{
                user: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }),

    uploadMeeting: protectedProcedure.input(z.object({
        projectId: z.string(),
        meetingUrl: z.string(),
        name: z.string(),
    })).mutation(async ({ctx, input}) => {
        const meeting = await ctx.db.meeting.create({
            data:{
                meetingUrl: input.meetingUrl,
                name: input.name,
                projectId: input.projectId,
                status: 'PROCESSING',
            }
        })
        return meeting
    }),

    getMeetings: protectedProcedure.input(z.object({
        projectId: z.string(),
    })).query(async ({ctx, input}) => {
        return await ctx.db.meeting.findMany({
            where: {projectId: input.projectId},
            include:{
                issues: true,
            }
        });
    }),
    
    deleteMeeting: protectedProcedure.input(z.object({
        meetingId: z.string(),
    })).mutation(async ({ctx, input}) => {
        return await ctx.db.meeting.delete({
            where: {id: input.meetingId},
        });
    }),

    getMeetingById: protectedProcedure.input(z.object({
        meetingId: z.string(),
    })).query(async ({ctx, input}) => {
        return await ctx.db.meeting.findUnique({
            where: {id: input.meetingId},
            include:{
                issues: true,
            }
        });
    }),

    deleteProject: protectedProcedure.input(z.object({
        projectId: z.string(),
    })).mutation(async ({ctx, input}) => {
        return await ctx.db.project.delete({
            where: {id: input.projectId},
        });
    }),

    getTeamMembers: protectedProcedure.input(z.object({
        projectId: z.string(),
    })).query(async ({ctx, input}) => {
        return await ctx.db.userToProject.findMany({
            where:{
                projectId: input.projectId
            },
            include:{
                user: true
            }
        })
    }),

    getMyCredits: protectedProcedure.query(async ({ctx}) => {
        const user = await ctx.db.user.findUnique({
            where: {
                id: ctx.user.userId!,
            },
            select:{
                credits: true
            }
        });
        
        if (!user) {
            return { credits: 0 };
        }
        
        return user;
    }),

    checkCredits: protectedProcedure.input(z.object({
        githubUrl: z.string(),
        githubToken: z.string().optional(),
    })).mutation(async ({ctx, input}) => {
        try {
            const fileCount = await checkCredits(input.githubUrl, input.githubToken);
            const userCredits = await ctx.db.user.findUnique({
                where: {
                    id: ctx.user.userId!,
                },
                select:{
                    credits: true
                }
            })
            return {
                fileCount,
                credits: userCredits?.credits || 0
            }
        } catch (error) {
            console.error("Error in checkCredits:", error);
            throw new TRPCError({
                code: 'BAD_REQUEST',
                message: error instanceof Error ? error.message : 'Failed to check repository credits'
            });
        }
    }),

    getPurchaseHistory: protectedProcedure.query(async ({ ctx }) => {
        return await ctx.db.razorpayTransaction.findMany({
            where: { userId: ctx.user.userId! },
            orderBy: { createdAt: 'desc' },
        });
    }),

    getIndexedFiles: protectedProcedure.input(z.object({
        projectId: z.string(),
    })).query(async ({ctx, input}) => {
        try {
            console.log(`Getting indexed files for project: ${input.projectId}`);
            const count = await ctx.db.sourceCodeEmbedding.count({
                where: {
                    projectId: input.projectId,
                },
            });
            console.log(`Indexed files count for project ${input.projectId}: ${count}`);
            return count;
        } catch (error) {
            console.error("Error getting indexed files count:", error);
            return 0;
        }
    }),

    // Test query to verify router is working
    testQuery: protectedProcedure.query(async () => {
        console.log("Test query called");
        return { message: "Router is working" };
    }),

    // Manual indexing trigger
    triggerIndexing: protectedProcedure.input(z.object({
        projectId: z.string(),
    })).mutation(async ({ctx, input}) => {
        try {
            const project = await ctx.db.project.findUnique({
                where: { id: input.projectId },
                select: { repoUrl: true, gitHubToken: true }
            });
            
            if (!project) {
                throw new Error("Project not found");
            }

            // Start indexing in background
            Promise.allSettled([
                pollCommits(input.projectId).catch(err => {
                    console.error("Commit polling failed:", err);
                    return { count: 0 };
                }),
                indexGithubRepo(input.projectId, project.repoUrl, project.gitHubToken || undefined).catch(err => {
                    console.error("Repository indexing failed:", err);
                })
            ]).then(results => {
                console.log("Manual indexing completed:", results);
            });

            return { success: true, message: "Indexing started" };
        } catch (error) {
            console.error("Error triggering indexing:", error);
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Failed to trigger indexing'
            });
        }
    }),

});
