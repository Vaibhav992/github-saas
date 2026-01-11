"use client"
import { Clipboard } from 'lucide-react'
import React, { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '~/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import useProject from '~/hooks/use-project'

const InviteButton = () => {
    const {projectId} = useProject()
    const [open,setOpen] = useState(false)
  return (
    <>
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700">
                <DialogHeader>
                    <DialogTitle className="text-gray-900 dark:text-gray-100">
                        Invite Team Members
                    </DialogTitle>
                </DialogHeader>
                <p className='text-sm text-gray-500 dark:text-gray-400'>
                    Ask them to copy and paste this link 
                </p>
                <Input readOnly className='mt-4 border-gray-200 dark:border-gray-600 focus:border-purple-500 focus:ring-purple-500 dark:bg-gray-800' onClick={()=>{
                    if (typeof window !== 'undefined') {
                        navigator.clipboard.writeText(`${window.location.origin}/join/${projectId}`)
                        toast.success("Copied to clipboard")
                    }
                }} value={`${typeof window !== 'undefined' ? window.location.origin : ''}/join/${projectId}`}/>
            </DialogContent>
        </Dialog>
        <Button size={'sm'} onClick={()=> setOpen(true)} className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all duration-200">
            Invite Members
        </Button>
    </>
  )
}

export default InviteButton