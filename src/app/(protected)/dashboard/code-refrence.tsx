"use client"

import React, { useState } from 'react'
import { Button } from '~/components/ui/button';
import { Tabs, TabsContent } from '~/components/ui/tabs';
import {Prism as SyntaxHighlighter} from 'react-syntax-highlighter';
import {lucario} from 'react-syntax-highlighter/dist/esm/styles/prism';
import { cn } from '~/lib/utils';

type Props ={
    filesRefrences:{
        fileName:string;
        sourceCode: string;
        summary:string;
    }[]
}
const CodeRefrence = ({ filesRefrences }: Props) => {
    const [tab,setTab] = useState(filesRefrences[0]?.fileName);
    if (filesRefrences.length === 0) return null

  return (
    <div className='w-full'>
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2">
          📁 Referenced Files ({filesRefrences.length})
        </h3>
      </div>
      
      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <div className='flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700 overflow-x-auto'>
            {filesRefrences.map((file) => (
                <Button 
                    variant={'ghost'} 
                    onClick={() => setTab(file.fileName)} 
                    key={file.fileName} 
                    className={cn(
                        'px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 whitespace-nowrap',
                        {
                            'bg-white dark:bg-gray-700 text-purple-600 dark:text-purple-400 shadow-sm border border-purple-200 dark:border-purple-700': tab === file.fileName,
                            'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50': tab !== file.fileName,
                        }
                    )}
                >
                    <span className="mr-1">📄</span>
                    {file.fileName}
                </Button>
            ))}
        </div>
        
        {filesRefrences.map((file) => (
            <TabsContent 
                key={file.fileName} 
                value={file.fileName} 
                className='mt-3 max-h-[30vh] overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900'
            >
                <div className="p-3 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                            📄 {file.fileName}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                            {file.sourceCode.split('\n').length} lines
                        </span>
                    </div>
                    {file.summary && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 italic">
                            💡 {file.summary}
                        </p>
                    )}
                </div>
                <div className="overflow-y-auto max-h-[25vh]">
                    <SyntaxHighlighter 
                        language='typescript' 
                        style={lucario}
                        customStyle={{
                            margin: 0,
                            borderRadius: 0,
                            fontSize: '12px',
                            lineHeight: '1.4'
                        }}
                    >
                        {file.sourceCode}
                    </SyntaxHighlighter>
                </div>
            </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

export default CodeRefrence