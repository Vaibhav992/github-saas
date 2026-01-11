"use client"

import { VideoIcon, Headphones, Calendar, Clock, AlertTriangle, ExternalLink, Loader2, Play } from 'lucide-react'
import Link from 'next/link'
import React, { useState } from 'react'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '~/components/ui/dialog'
import { api, RouterOutputs } from '~/trpc/react'

type Props = {
    meetingId: string
}

const IssuesList = ({meetingId}:Props) => {
    const {data:meeting,isLoading} = api.project.getMeetingById.useQuery({meetingId},{
        refetchInterval:4000,
    })
    
    if(isLoading || !meeting){
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="flex items-center gap-3">
                    <Loader2 className="h-6 w-6 animate-spin text-purple-600" />
                    <span className="text-gray-600 dark:text-gray-400">Loading meeting details...</span>
                </div>
            </div>
        )
    }
    
  return (
    <div className="space-y-6">
        {/* Header */}
        <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
                        <VideoIcon className="h-8 w-8 text-white"/>
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                            <Calendar className="h-4 w-4" />
                            <span>Meeting on {meeting.createdAt.toLocaleDateString()}</span>
                        </div>
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                            {meeting.name}
                        </h1>
                        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                            <div className="flex items-center gap-1">
                                <AlertTriangle className="h-4 w-4" />
                                <span>{meeting.issues.length} issues identified</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <Button 
                        variant="outline" 
                        className="border-purple-200 text-purple-700 hover:bg-purple-50 dark:border-purple-700 dark:text-purple-300 dark:hover:bg-purple-900/20"
                        asChild
                    >
                        <Link href={meeting.meetingUrl ?? ""} target="_blank">
                            <Headphones className="h-4 w-4 mr-2" />
                            Listen to Meeting
                        </Link>
                    </Button>
                </div>
            </div>
        </div>

        {/* Issues Grid */}
        <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                Identified Issues
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {meeting.issues.map(issue =>(
                    <IssueCard key={issue.id} issue={issue} />
                ))}
            </div>
        </div>
    </div>
  )
}

function IssueCard({issue}:{issue: NonNullable<RouterOutputs['project']['getMeetingById']>['issues'][number]}){
    const [open, setOpen] = useState(false);
    
    return (
        <>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-2xl bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold text-gray-900 dark:text-gray-100">
                            {issue.gist}
                        </DialogTitle>
                        <DialogDescription className="text-gray-600 dark:text-gray-400">
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                {issue.createdAt.toLocaleDateString()}
                            </div>
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4">
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                            <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Summary</h3>
                            <p className="text-gray-700 dark:text-gray-300">{issue.headline}</p>
                        </div>
                        
                        <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 rounded-lg p-4 border-l-4 border-purple-500">
                            <div className="flex items-center gap-2 mb-2">
                                <Clock className="h-4 w-4 text-purple-600" />
                                <span className="text-sm font-medium text-purple-700 dark:text-purple-300">Timeline</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <span className="bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 px-2 py-1 rounded">
                                    {issue.start}
                                </span>
                                <span className="text-gray-500">to</span>
                                <span className="bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 px-2 py-1 rounded">
                                    {issue.end}
                                </span>
                            </div>
                            <p className="text-gray-700 dark:text-gray-300 mt-2 font-medium">
                                {issue.summary}
                            </p>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        
            <Card className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group">
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg text-gray-900 dark:text-gray-100 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors duration-200">
                        {issue.gist}
                    </CardTitle>
                    <CardDescription className="text-gray-600 dark:text-gray-400 line-clamp-2">
                        {issue.headline}
                    </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                            <Clock className="h-4 w-4" />
                            <span>{issue.start} - {issue.end}</span>
                        </div>
                        <Button 
                            onClick={() => setOpen(true)}
                            size="sm"
                            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                        >
                            <Play className="h-4 w-4 mr-1" />
                            View Details
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </>
    )
}

export default IssuesList