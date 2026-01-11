"use client"
import React, { Fragment, useState } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '~/components/ui/sheet';
import useProject from '~/hooks/use-project'
import { api } from '~/trpc/react';
import AskQuestionCard from '../dashboard/ask-question-card';
import MarkdownPreview from '@uiw/react-markdown-preview';
import CodeRefrence from '../dashboard/code-refrence';
import { useTheme } from 'next-themes';
import { Button } from '~/components/ui/button';
import { Textarea } from '~/components/ui/textarea';
import { Loader2, Send, MessageSquare, Sparkles, Bot } from 'lucide-react';
import { Logo } from '../../components/logo';
import { askQuestion } from '../dashboard/action';
import { readStreamableValue } from 'ai/rsc';
import { toast } from 'sonner';

const QAPage = () => {
  const {projectId, project} = useProject();
  const {data: questions} = api.project.getQuestions.useQuery({projectId}); 
  const { theme } = useTheme()
  const [questionIndex, setQuestionIndex] = useState(0);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [chatMessages, setChatMessages] = useState<Array<{type: 'user' | 'ai', content: string, timestamp: Date}>>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const question = questions?.[questionIndex];

  const openChat = (selectedQuestion: any) => {
    setCurrentQuestion(selectedQuestion);
    setChatMessages([
      {
        type: 'user',
        content: selectedQuestion.question,
        timestamp: selectedQuestion.createdAt
      },
      {
        type: 'ai',
        content: selectedQuestion.answer,
        timestamp: new Date()
      }
    ]);
    setIsChatOpen(true);
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !project?.id) return;
    
    setIsLoading(true);
    const userMessage = {
      type: 'user' as const,
      content: newMessage,
      timestamp: new Date()
    };
    
    setChatMessages(prev => [...prev, userMessage]);
    setNewMessage('');

    try {
      const {output, filesRefrences} = await askQuestion(newMessage, project.id);
      
      let aiResponse = '';
      for await (const delta of readStreamableValue(output)){
        if(delta){
          aiResponse += delta;
        }
      }
      
      if (!aiResponse) {
        aiResponse = "Sorry, I couldn't process your question. Please try again with a more specific question.";
      }
      
      const aiMessage = {
        type: 'ai' as const,
        content: aiResponse,
        timestamp: new Date()
      };
      
      setChatMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error asking question:', error);
      const errorMessage = {
        type: 'ai' as const,
        content: "Sorry, I encountered an error while processing your question. Please try again.",
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
            <MessageSquare className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Q&A History
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">Continue conversations with Victoria AI</p>
          </div>
        </div>
        
        <AskQuestionCard/>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Saved Conversations</h2>
        <div className="grid gap-4">
          {questions?.map((question, index) => (
            <div 
              key={question.id}
              className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
              onClick={() => openChat(question)}
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                  <Bot className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900 dark:text-gray-100 line-clamp-1">
                      {question.question}
                    </h3>
                    <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap ml-2">
                      {question.createdAt.toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 line-clamp-2 text-sm">
                    {question.answer}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center gap-1 text-xs text-purple-600 dark:text-purple-400">
                      <MessageSquare className="h-3 w-3" />
                      <span>Click to continue chat</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Persistent Chat Modal */}
      <Sheet open={isChatOpen} onOpenChange={setIsChatOpen}>
        <SheetContent className="w-full sm:max-w-2xl p-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700">
          <div className="flex flex-col h-full">
            {/* Header */}
            <SheetHeader className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30">
              <div className="flex items-center gap-3">
                <Logo size="sm" />
                <div>
                  <SheetTitle className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    Victoria AI Chat
                  </SheetTitle>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Continue your conversation</p>
                </div>
              </div>
            </SheetHeader>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatMessages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${
                    message.type === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.type === 'ai' && (
                    <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                  )}
                  
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      message.type === 'user'
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-800'
                    }`}
                  >
                    <div className="text-sm">
                      {message.type === 'ai' ? (
                        <MarkdownPreview
                          source={message.content}
                          style={{ background: 'transparent' }}
                          wrapperElement={{
                            "data-color-mode": theme === 'dark' ? 'dark' : 'light',
                          }}
                        />
                      ) : (
                        <p>{message.content}</p>
                      )}
                    </div>
                    <div className={`text-xs mt-1 ${
                      message.type === 'user' ? 'text-white/70' : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                  
                  {message.type === 'user' && (
                    <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">U</span>
                    </div>
                  )}
                </div>
              ))}
              
              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-purple-600" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Victoria AI is thinking...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
              <div className="flex gap-2">
                <Textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Ask a follow-up question..."
                  className="flex-1 resize-none border-gray-200 dark:border-gray-600 focus:border-purple-500 focus:ring-purple-500 dark:bg-gray-800"
                  rows={2}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                />
                <Button
                  onClick={sendMessage}
                  disabled={isLoading || !newMessage.trim()}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default QAPage