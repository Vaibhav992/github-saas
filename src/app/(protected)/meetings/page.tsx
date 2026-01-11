"use client"
import React from 'react'
import useProject from '~/hooks/use-project'
import { api } from '~/trpc/react'
import MeetingCard from '../dashboard/meeting-card'
import Link from 'next/link'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { toast } from 'sonner'
import { ref } from 'firebase/storage'
import useRefetch from '~/hooks/use-refetch'

const MeetingPage = () => {
    const {projectId}= useProject()
    const {data: meetings, isLoading} = api.project.getMeetings.useQuery({projectId},{
        refetchInterval: 4000
    })
    const deleteMeeting = api.project.deleteMeeting.useMutation();
    const refetch = useRefetch()
  return (
    <>
        <MeetingCard/>
        <div className="h-6"></div>
        <h1 className='text-xl font-semibold text-gray-900 dark:text-gray-100'>Meetings</h1>
        <div className="h-1"></div>
        {meetings && meetings.length === 0 && <div className="text-gray-600 dark:text-gray-400">No meetings found</div> }
        {isLoading && <div className="text-gray-600 dark:text-gray-400">Loading...</div>}
        <ul className='divide-y divide-gray-200 dark:divide-gray-700'>
            {meetings?.map(meeting=>(
                <li key={meeting.id} className='flex items-center justify-between py-5 gap-x-6'>
                    <div>
                        <div className='min-w-0 '>
                            <div className='flex items-center gap-2 '>
                                <Link href={`/meetings/${meeting.id}`} className='text-sm font-semibold text-gray-900 dark:text-gray-100 hover:text-purple-600 dark:hover:text-purple-400 hover:underline'>
                                    {meeting.name}
                                </Link>
                                {meeting.status === 'PROCESSING' && (
                                    <Badge className='bg-gradient-to-r from-yellow-500 to-orange-500 text-white'>
                                        Processing...
                                    </Badge>
                                )}
                            </div>
                        </div>
                        <div className='flex items-center text-xs text-gray-500 dark:text-gray-400 gap-x-2'>
                                <p className='whitespace-nowrap'>
                                    {meeting.createdAt.toLocaleDateString()}
                                </p>
                                <p className='truncate'>
                                    {meeting.issues.length} issues
                                </p>
                        </div>
                    </div>
                    <div className='flex items-center felx-none gap-x-4'>
                                <Link href={`/meetings/${meeting.id}`}  className='text-sm font-semibold'>
                                    <Button variant={'outline'} className="border-purple-200 text-purple-700 hover:bg-purple-50 dark:border-purple-700 dark:text-purple-300 dark:hover:bg-purple-900/20">
                                        View
                                    </Button>
                                </Link>
                                <Button size={'sm'} disabled={deleteMeeting.isPending} variant={'destructive'} onClick={()=>{ deleteMeeting.mutate({meetingId:meeting.id},{
                                    onSuccess:()=>{
                                        toast.success('Meeting deleted successfully')
                                        refetch()
                                    },
                                    onError:()=>{
                                        toast.error('Failed to delete meeting')
                                    }
                                }) }} className="bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700">
                                    Delete
                                </Button>
                    </div>
                </li>
            ))}
        </ul>
    </>
  )
}

export default MeetingPage