"use client"

import React from 'react'
import { Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { Card, CardContent } from '~/components/ui/card'

interface RateLimitStatusProps {
  isProcessing: boolean
  queueLength: number
  lastRequestTime: number
}

export function RateLimitStatus({ isProcessing, queueLength, lastRequestTime }: RateLimitStatusProps) {
  const timeSinceLastRequest = Date.now() - lastRequestTime
  const nextRequestIn = Math.max(0, 5000 - timeSinceLastRequest) // 5 second interval

  if (!isProcessing && queueLength === 0) {
    return null
  }

  return (
    <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          {isProcessing ? (
            <Clock className="h-5 w-5 text-blue-600 animate-spin" />
          ) : (
            <AlertCircle className="h-5 w-5 text-blue-600" />
          )}
          
          <div className="flex-1">
            <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
              {isProcessing ? 'Processing AI Analysis...' : 'Rate Limited'}
            </p>
            <p className="text-xs text-blue-700 dark:text-blue-300">
              {isProcessing 
                ? 'Analyzing code with AI (this may take a few minutes)'
                : `Next request in ${Math.ceil(nextRequestIn / 1000)}s (${queueLength} in queue)`
              }
            </p>
          </div>
          
          {queueLength > 0 && (
            <div className="text-xs text-blue-600 dark:text-blue-400 font-mono">
              {queueLength} queued
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
