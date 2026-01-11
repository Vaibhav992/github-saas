"use client"
import React, { use, useState } from 'react'
import useProject from '~/hooks/use-project'
import { Card, CardHeader, CardTitle, CardContent } from '~/components/ui/card'
import { Button } from '~/components/ui/button'
import { Textarea } from '~/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '~/components/ui/dialog'
import Image from 'next/image'
import { readStreamableValue } from 'ai/rsc'
import MarkdownPreview from '@uiw/react-markdown-preview';
import { useTheme } from 'next-themes';
import { api } from '~/trpc/react'
import { toast } from 'sonner'
import useRefetch from '~/hooks/use-refetch'
import { askQuestion } from './action'
import CodeRefrence from './code-refrence'
import { Bot, Loader2, Sparkles } from 'lucide-react';


const AskQuestionCard = () => {
  const {project} = useProject()
  const { theme } = useTheme()
  const [question, setQuestion] = useState('')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [filesReferences, setFilesReferences] = useState<{fileName: string, sourceCode: string, summary: string}[]>([])
  const [answer, setAnswer] = useState('')
  const saveAnswer= api.project.saveAnswer.useMutation()
  
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    setAnswer('')
    setFilesReferences([])
    e.preventDefault()
    if (!project?.id) return
    setLoading(true)

    const {output, filesRefrences} = await askQuestion(question, project.id)
    setOpen(true)
    setFilesReferences(filesRefrences)

    for await (const delta of readStreamableValue(output)){
      if(delta){
        setAnswer((ans) => ans + delta)
      }
    }
    setLoading(false)
  }
  const refetch = useRefetch();

  return (
    <>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[85vw] max-h-[90vh] overflow-hidden flex flex-col"> 
        <DialogHeader className="border-b border-gray-200 dark:border-gray-700 pb-4">
          <div className="flex items-center justify-between">
            <DialogTitle>
              <div className='flex items-center gap-3'>
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
                  <Bot className="h-5 w-5 text-white" />
                </div>
                <h1 className='text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent'>Victoria AI</h1>
              </div>
            </DialogTitle>

            <Button variant={'outline'} disabled={saveAnswer.isPending} onClick={()=>{
              saveAnswer.mutate({
                projectId: project!.id,
                question,
                answer,
                filesRefrences: filesReferences
              },{
                onSuccess:()=>{
                  toast.success('Answer saved successfully')
                  refetch();
                },
                onError: (error) => {
                  toast.error("Failed to save answer");
                }
              })
            }}>
              Save Answer
            </Button>
          </div>
        </DialogHeader>
      
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <MarkdownPreview 
              source={answer} 
              className='prose dark:prose-invert max-w-none' 
              style={{ background: 'transparent' }}
              wrapperElement={{
                "data-color-mode": theme === 'dark' ? 'dark' : 'light',
              }}
            />
          </div>
          
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <CodeRefrence filesRefrences={filesReferences} />
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 p-4 flex justify-end">
          <Button 
            variant="outline" 
            onClick={() => { setOpen(false) }} 
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border-0"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
      
      {/* Ask Question Card */}
      <Card className='relative col-span-3 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-all duration-300'>
        <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 border-b border-gray-200 dark:border-gray-700">
          <CardTitle className="flex items-center gap-3 text-gray-900 dark:text-gray-100">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Victoria AI Assistant
              </h3>

            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={onSubmit} onKeyDown={(e) => { if (e.key === 'Enter') onSubmit(e); }}>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                  Ask Victoria AI about your code
                </label>
                <Textarea 
                  className='h-32 border-gray-200 dark:border-gray-600 focus:border-purple-500 focus:ring-purple-500 resize-none dark:bg-gray-800 placeholder-gray-500 dark:placeholder-gray-400' 
                  placeholder='Which file should I edit to change the home page? How can I add a new feature? What does this function do?' 
                  value={question} 
                  onChange={(e) => setQuestion(e.target.value)}
                />
              </div>
              <Button 
                type='submit' 
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 h-12 text-base font-medium"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    Victoria AI is thinking...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 mr-2" />
                    Ask Victoria AI
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      
    </>
  )
}

export default AskQuestionCard