"use client"
import { ExternalLink, Github, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import Link from 'next/link';
import React from 'react'
import useProject from '~/hooks/use-project';
import AskQuestionCard from './ask-question-card';
import MeetingCard from './meeting-card';
import CommitLog from './commit-log';
import DeleteButton from './delete-button';
import InviteButton from './invite-button';
import TeamMembers from './team-members';
import CodeAnalysisDashboard from './code-analysis-dashboard';
import { api } from '~/trpc/react';

const page = () => {
  const { project, projects } = useProject();
  
  const { data: indexedFiles, error: indexingError, isLoading } = api.project.getIndexedFiles.useQuery(
    { projectId: project?.id || '' },
    { 
      enabled: !!project?.id, 
      refetchInterval: 10000, 
      retry: 2, 
      retryDelay: 2000, 
    }
  );

  // Show welcome screen for new users without projects
  if (projects && projects.length === 0) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center mx-auto mb-6">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
            Welcome to Victoria AI
          </h1>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            Get started by creating your first project and connecting your GitHub repository.
          </p>
          <Link 
            href="/create"
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 font-medium"
          >
            <Github className="h-5 w-5 mr-2" />
            Create Your First Project
          </Link>
        </div>
      </div>
    );
  }
  
  // Show indexing status if we have data showing 0 files, or if we're loading/error (assume indexing in progress)
  const isIndexing = indexedFiles !== undefined ? indexedFiles === 0 : (isLoading || !!indexingError);
  
  // Debug logging
  console.log('Indexing status:', { indexedFiles, indexingError, isLoading, isIndexing, projectId: project?.id });
  
  // Manual indexing trigger
  const triggerIndexing = api.project.triggerIndexing.useMutation({
    onSuccess: () => {
      console.log('Indexing triggered successfully');
    },
    onError: (error) => {
      console.error('Failed to trigger indexing:', error);
    }
  });
  
  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        {/* Project Info */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {project?.name || 'Project Dashboard'}
              </h1>
              <p className="text-sm text-gray-600">AI-Powered Development Assistant</p>
            </div>
          </div>
        </div>

        {/* GitHub Link */}
        {project?.repoUrl && (
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl px-4 py-3 shadow-lg">
            <div className="flex items-center">
              <Github className="h-5 w-5 text-white" />
              <div className="ml-2">
                <p className="text-sm font-medium text-white">
                  Linked to{" "}
                  <Link 
                    href={project.repoUrl} 
                    target="_blank" 
                    className="inline-flex items-center text-white/90 hover:text-white hover:underline transition-colors duration-200"
                  >
                    {project.repoUrl.split('/').slice(-2).join('/')}
                    <ExternalLink className="h-4 w-4 ml-1" />
                  </Link>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Indexing Status */}
      {isIndexing && (
        <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl px-6 py-4 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Loader2 className="h-6 w-6 text-white animate-spin" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Indexing Repository...
                </p>
                <p className="text-xs text-white/90">
                  This may take a few minutes
                </p>
                {indexingError && (
                  <p className="text-xs text-white/80 mt-1">
                    Checking status...
                  </p>
                )}
                {indexedFiles === 0 && (
                  <p className="text-xs text-white/80 mt-1">
                    {indexedFiles} files indexed so far
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={() => triggerIndexing.mutate({ projectId: project?.id || '' })}
              disabled={triggerIndexing.isPending}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white text-sm rounded-lg flex items-center gap-2 disabled:opacity-50 transition-all duration-200"
            >
              <RefreshCw className={`h-4 w-4 ${triggerIndexing.isPending ? 'animate-spin' : ''}`} />
              {triggerIndexing.isPending ? 'Starting...' : 'Restart'}
            </button>
          </div>
        </div>
      )}

      {/* Project Actions */}
      <div className="flex items-center gap-4 flex-wrap">
        <TeamMembers/>
        <InviteButton/>
        <DeleteButton/>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <AskQuestionCard />
        <MeetingCard/>
      </div>

      {/* Code Analysis Dashboard */}
      <div className="mt-8">
        <CodeAnalysisDashboard />
      </div>

      {/* Commit Log */}
      <div className="mt-8">
        <CommitLog/>
      </div>
    </div>
  )
}

export default page