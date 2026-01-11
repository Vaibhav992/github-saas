"use client"

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Shield, 
  AlertTriangle, 
  Activity, 
  Code, 
  Package, 
  TrendingUp, 
  RefreshCw, 
  Loader2,
  CheckCircle,
  XCircle,
  Info,
  Zap,
  Target,
  BarChart3
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Button } from '~/components/ui/button'
import { Badge } from '~/components/ui/badge'
import { Progress } from '~/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { RateLimitStatus } from '~/components/ui/rate-limit-status'
import { api } from '~/trpc/react'
import useProject from '~/hooks/use-project'
import { toast } from 'sonner'

interface AnalysisData {
  healthScore: number
  vulnerabilities: Array<{
    id: string
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO'
    type: string
    title: string
    description: string
    filePath?: string
    lineNumber?: number
    fixSuggestion?: string
    confidence: number
  }>
  qualityMetrics: Array<{
    id: string
    metricType: string
    value: number
    maxValue?: number
    unit?: string
    description: string
    filePath?: string
    suggestion?: string
  }>
  performanceIssues: Array<{
    id: string
    issueType: string
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO'
    title: string
    description: string
    filePath?: string
    lineNumber?: number
    impact: string
    suggestion?: string
    estimatedFix?: string
  }>
  codeSmells: Array<{
    id: string
    smellType: string
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO'
    title: string
    description: string
    filePath?: string
    lineNumber?: number
    suggestion?: string
    refactorComplexity?: string
  }>
  dependencies: Array<{
    id: string
    name: string
    version: string
    latestVersion?: string
    isOutdated: boolean
    hasVulnerabilities: boolean
    license?: string
    description?: string
    filePath?: string
    vulnerabilityCount: number
  }>
}

const CodeAnalysisDashboard = () => {
  const { project } = useProject()
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [analysisProgress, setAnalysisProgress] = useState(0)

  // Fetch latest analysis data
  const { data: latestAnalysis, refetch: refetchAnalysis } = api.codeAnalysis.getLatestAnalysis.useQuery(
    { projectId: project?.id || '' },
    { 
      enabled: !!project?.id
    }
  )

  // Update analysis data when latestAnalysis changes
  useEffect(() => {
    if (latestAnalysis) {
      setAnalysisData({
        healthScore: latestAnalysis.healthScore,
        vulnerabilities: latestAnalysis.vulnerabilities.map((v: any) => ({
          id: v.id,
          severity: v.severity as any,
          type: v.type,
          title: v.title,
          description: v.description,
          filePath: v.filePath || undefined,
          lineNumber: v.lineNumber || undefined,
          fixSuggestion: v.fixSuggestion || undefined,
          confidence: v.confidence
        })),
        qualityMetrics: latestAnalysis.qualityMetrics.map((m: any) => ({
          id: m.id,
          metricType: m.metricType,
          value: m.value,
          maxValue: m.maxValue || undefined,
          unit: m.unit || undefined,
          description: m.description,
          filePath: m.filePath || undefined,
          suggestion: m.suggestion || undefined
        })),
        performanceIssues: latestAnalysis.performanceIssues.map((p: any) => ({
          id: p.id,
          issueType: p.issueType,
          severity: p.severity as any,
          title: p.title,
          description: p.description,
          filePath: p.filePath || undefined,
          lineNumber: p.lineNumber || undefined,
          impact: p.impact,
          suggestion: p.suggestion || undefined,
          estimatedFix: p.estimatedFix || undefined
        })),
        codeSmells: latestAnalysis.codeSmells.map((s: any) => ({
          id: s.id,
          smellType: s.smellType,
          severity: s.severity as any,
          title: s.title,
          description: s.description,
          filePath: s.filePath || undefined,
          lineNumber: s.lineNumber || undefined,
          suggestion: s.suggestion || undefined,
          refactorComplexity: s.refactorComplexity || undefined
        })),
        dependencies: latestAnalysis.dependencies.map((d: any) => ({
          id: d.id,
          name: d.name,
          version: d.version,
          latestVersion: d.latestVersion || undefined,
          isOutdated: d.isOutdated,
          hasVulnerabilities: d.hasVulnerabilities,
          license: d.license || undefined,
          description: d.description || undefined,
          filePath: d.filePath || undefined,
          vulnerabilityCount: d.vulnerabilityCount
        }))
      })
    }
  }, [latestAnalysis])

  // Run analysis mutation
  const runAnalysisMutation = api.codeAnalysis.runAnalysis.useMutation({
      onSuccess: () => {
        toast.success('Code analysis completed successfully!')
        // Reset analysis data to trigger re-render with updated health score
        setAnalysisData(null)
        // Refetch analysis data
        refetchAnalysis()
      },
    onError: (error) => {
      toast.error('Failed to run code analysis: ' + error.message)
    }
  })

  const handleRunAnalysis = async () => {
    if (!project?.id) return
    
    setIsAnalyzing(true)
    setAnalysisProgress(0)
    
    // Simulate progress updates
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 90) return prev
        return prev + Math.random() * 10
      })
    }, 1000)
    
    try {
      await runAnalysisMutation.mutateAsync({ projectId: project.id })
      setAnalysisProgress(100)
    } finally {
      clearInterval(progressInterval)
      setTimeout(() => {
        setIsAnalyzing(false)
        setAnalysisProgress(0)
      }, 500)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'bg-red-500'
      case 'HIGH': return 'bg-orange-500'
      case 'MEDIUM': return 'bg-yellow-500'
      case 'LOW': return 'bg-blue-500'
      case 'INFO': return 'bg-gray-500'
      default: return 'bg-gray-500'
    }
  }

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500'
    if (score >= 60) return 'text-yellow-500'
    return 'text-red-500'
  }

  const getHealthScoreBg = (score: number) => {
    if (score >= 80) return 'from-green-500 to-green-600'
    if (score >= 60) return 'from-yellow-500 to-yellow-600'
    return 'from-red-500 to-red-600'
  }

  if (!analysisData && (!latestAnalysis || latestAnalysis === null)) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Code Analysis Dashboard
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                AI-powered code quality and security analysis
              </p>
            </div>
          </div>
          
          <Button
            onClick={handleRunAnalysis}
            disabled={isAnalyzing}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Run Analysis
              </>
            )}
          </Button>
        </div>

        {/* Rate Limit Status */}
        {isAnalyzing && (
          <RateLimitStatus 
            isProcessing={isAnalyzing}
            queueLength={0} // This would need to be passed from the rate limiter
            lastRequestTime={0} // This would need to be passed from the rate limiter
          />
        )}

        {/* No Analysis State */}
        <Card className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700 shadow-lg">
          <CardContent className="p-12 text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <BarChart3 className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
              No Analysis Found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
              Run your first code analysis to get insights into vulnerabilities, quality metrics, performance issues, and code smells.
            </p>
            <Button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Starting Analysis...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  Start Code Analysis
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }


  if (isAnalyzing) {
    return (
      <div className="relative w-full max-w-full overflow-hidden">
        {/* Blurred background content */}
        <div className="space-y-6 blur-sm pointer-events-none opacity-50">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Code Analysis Dashboard
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  AI-powered code quality and security analysis
                </p>
              </div>
            </div>
          </div>

          {/* Placeholder cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700 shadow-lg">
                <CardContent className="p-6">
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Loading overlay - Fixed positioning and sizing */}
        <div className="loading-overlay fixed inset-0 flex items-center justify-center bg-white/90 dark:bg-gray-900/90 backdrop-blur-md">
          <div className="text-center space-y-4 max-w-md mx-4">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center mx-auto">
              <Loader2 className="h-8 w-8 text-white animate-spin" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Analyzing Your Codebase
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                AI is analyzing your code for vulnerabilities, quality metrics, and performance issues...
              </p>
              
              {/* Progress bar */}
              <div className="mt-4 w-full max-w-xs mx-auto">
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                  <span>Progress</span>
                  <span>{Math.floor(analysisProgress)}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-600 to-pink-600 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${Math.min(analysisProgress, 100)}%` }}
                  />
                </div>
              </div>
              
              <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                Analyzing up to 10 most important files for faster results
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Show loading only if we have latestAnalysis but no analysisData yet
  if (latestAnalysis && !analysisData) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    )
  }

  // If we have analysis data but it's empty (no real analysis), show the "No Analysis Found" state
  if (analysisData && 
      analysisData.vulnerabilities.length === 0 && 
      analysisData.qualityMetrics.length === 0 && 
      analysisData.performanceIssues.length === 0 && 
      analysisData.codeSmells.length === 0 && 
      analysisData.dependencies.length === 0) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Code Analysis Dashboard
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                AI-powered code quality and security analysis
              </p>
            </div>
          </div>
          
          <Button
            onClick={handleRunAnalysis}
            disabled={isAnalyzing}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Run Analysis
              </>
            )}
          </Button>
        </div>

        {/* Rate Limit Status */}
        {isAnalyzing && (
          <RateLimitStatus 
            isProcessing={isAnalyzing}
            queueLength={0}
            lastRequestTime={0}
          />
        )}

        {/* No Analysis State */}
        <Card className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700 shadow-lg">
          <CardContent className="p-12 text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <BarChart3 className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
              No Analysis Found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
              Run your first code analysis to get insights into vulnerabilities, quality metrics, performance issues, and code smells.
            </p>
            <Button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Starting Analysis...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  Start Code Analysis
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!analysisData) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
            <BarChart3 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Code Analysis Dashboard
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              AI-powered code quality and security analysis
            </p>
          </div>
        </div>
        
        <Button
          onClick={handleRunAnalysis}
          disabled={isAnalyzing}
          className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4 mr-2" />
              Run Analysis
            </>
          )}
        </Button>
      </div>

      {/* Health Score Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 border-b border-gray-200 dark:border-gray-700">
            <CardTitle className="flex items-center gap-3 text-gray-900 dark:text-gray-100">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
                <Target className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Overall Health Score
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Based on security, quality, and performance metrics
                </p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className={`text-4xl font-bold ${getHealthScoreColor(analysisData?.healthScore || 0)}`}>
                    {analysisData?.healthScore || 0}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Health Score</div>
                </div>
                <div className="w-32">
                  <Progress 
                    value={analysisData.healthScore} 
                    className="h-3"
                  />
                </div>
              </div>
              <div className="text-right">
                <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${getHealthScoreBg(analysisData.healthScore)} flex items-center justify-center`}>
                  {analysisData.healthScore >= 80 ? (
                    <CheckCircle className="h-8 w-8 text-white" />
                  ) : analysisData.healthScore >= 60 ? (
                    <AlertTriangle className="h-8 w-8 text-white" />
                  ) : (
                    <XCircle className="h-8 w-8 text-white" />
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Analysis Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border border-gray-200 dark:border-gray-700">
          <TabsTrigger value="overview" className="data-[state=active]:bg-purple-100 data-[state=active]:text-purple-700">
            Overview
          </TabsTrigger>
          <TabsTrigger value="vulnerabilities" className="data-[state=active]:bg-red-100 data-[state=active]:text-red-700">
            Vulnerabilities
          </TabsTrigger>
          <TabsTrigger value="quality" className="data-[state=active]:bg-blue-100 data-[state=active]:text-blue-700">
            Quality
          </TabsTrigger>
          <TabsTrigger value="performance" className="data-[state=active]:bg-yellow-100 data-[state=active]:text-yellow-700">
            Performance
          </TabsTrigger>
          <TabsTrigger value="dependencies" className="data-[state=active]:bg-green-100 data-[state=active]:text-green-700">
            Dependencies
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Vulnerabilities Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Vulnerabilities</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {analysisData.vulnerabilities.length}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-xl flex items-center justify-center">
                      <Shield className="h-6 w-6 text-red-600" />
                    </div>
                  </div>
                  <div className="mt-4 space-y-1">
                    {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'].map(severity => {
                      const count = analysisData.vulnerabilities.filter(v => v.severity === severity).length
                      return count > 0 ? (
                        <div key={severity} className="flex items-center justify-between text-xs">
                          <span className="text-gray-600 dark:text-gray-400 capitalize">{severity.toLowerCase()}</span>
                          <Badge className={`${getSeverityColor(severity)} text-white text-xs`}>
                            {count}
                          </Badge>
                        </div>
                      ) : null
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Quality Metrics Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Quality Metrics</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {analysisData.qualityMetrics.length}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
                      <Code className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      Avg. Complexity: {analysisData.qualityMetrics.find(m => m.metricType === 'complexity')?.value.toFixed(1) || 'N/A'}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      Maintainability: {analysisData.qualityMetrics.find(m => m.metricType === 'maintainability')?.value.toFixed(0) || 'N/A'}%
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Performance Issues Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <Card className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Performance Issues</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {analysisData.performanceIssues.length}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/20 rounded-xl flex items-center justify-center">
                      <Activity className="h-6 w-6 text-yellow-600" />
                    </div>
                  </div>
                  <div className="mt-4 space-y-1">
                    {['high', 'medium', 'low'].map(impact => {
                      const count = analysisData.performanceIssues.filter(p => p.impact === impact).length
                      return count > 0 ? (
                        <div key={impact} className="flex items-center justify-between text-xs">
                          <span className="text-gray-600 dark:text-gray-400 capitalize">{impact} impact</span>
                          <Badge variant="outline" className="text-xs">
                            {count}
                          </Badge>
                        </div>
                      ) : null
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Dependencies Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Card className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Dependencies</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {analysisData.dependencies.length}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-xl flex items-center justify-center">
                      <Package className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                  <div className="mt-4 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600 dark:text-gray-400">Outdated</span>
                      <Badge variant="outline" className="text-xs">
                        {analysisData.dependencies.filter(d => d.isOutdated).length}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600 dark:text-gray-400">Vulnerable</span>
                      <Badge variant="outline" className="text-xs">
                        {analysisData.dependencies.filter(d => d.hasVulnerabilities).length}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        {/* Vulnerabilities Tab */}
        <TabsContent value="vulnerabilities" className="space-y-6">
          <div className="space-y-4">
            {analysisData.vulnerabilities.map((vuln, index) => (
              <motion.div
                key={vuln.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Badge className={`${getSeverityColor(vuln.severity)} text-white`}>
                            {vuln.severity}
                          </Badge>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {vuln.title}
                          </h3>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 mb-3">
                          {vuln.description}
                        </p>
                        {vuln.filePath && (
                          <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                            📁 {vuln.filePath}
                            {vuln.lineNumber && `:${vuln.lineNumber}`}
                          </div>
                        )}
                        {vuln.fixSuggestion && (
                          <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                            <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                              💡 Fix Suggestion:
                            </p>
                            <p className="text-sm text-blue-800 dark:text-blue-200">
                              {vuln.fixSuggestion}
                            </p>
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          Confidence: {(vuln.confidence * 100).toFixed(0)}%
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        {/* Quality Tab */}
        <TabsContent value="quality" className="space-y-6">
          <div className="space-y-4">
            {analysisData.qualityMetrics.map((metric, index) => (
              <motion.div
                key={metric.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 capitalize">
                          {metric.metricType.replace('_', ' ')}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          {metric.description}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                          {metric.value}
                          {metric.unit && <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">{metric.unit}</span>}
                        </div>
                        {metric.maxValue && (
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            / {metric.maxValue}
                          </div>
                        )}
                      </div>
                    </div>
                    {metric.maxValue && (
                      <div className="mb-4">
                        <Progress 
                          value={(metric.value / metric.maxValue) * 100} 
                          className="h-2"
                        />
                      </div>
                    )}
                    {metric.suggestion && (
                      <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg">
                        <p className="text-sm font-medium text-purple-900 dark:text-purple-100 mb-1">
                          💡 Suggestion:
                        </p>
                        <p className="text-sm text-purple-800 dark:text-purple-200">
                          {metric.suggestion}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <div className="space-y-4">
            {analysisData.performanceIssues.map((issue, index) => (
              <motion.div
                key={issue.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Badge className={`${getSeverityColor(issue.severity)} text-white`}>
                            {issue.severity}
                          </Badge>
                          <Badge variant="outline" className={`${
                            issue.impact === 'high' ? 'border-red-500 text-red-700' :
                            issue.impact === 'medium' ? 'border-yellow-500 text-yellow-700' :
                            'border-green-500 text-green-700'
                          }`}>
                            {issue.impact} impact
                          </Badge>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {issue.title}
                          </h3>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 mb-3">
                          {issue.description}
                        </p>
                        {issue.filePath && (
                          <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                            📁 {issue.filePath}
                            {issue.lineNumber && `:${issue.lineNumber}`}
                          </div>
                        )}
                        {issue.suggestion && (
                          <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                            <p className="text-sm font-medium text-yellow-900 dark:text-yellow-100 mb-1">
                              💡 Performance Fix:
                            </p>
                            <p className="text-sm text-yellow-800 dark:text-yellow-200">
                              {issue.suggestion}
                            </p>
                          </div>
                        )}
                        {issue.estimatedFix && (
                          <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                            ⏱️ Estimated fix time: {issue.estimatedFix}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        {/* Dependencies Tab */}
        <TabsContent value="dependencies" className="space-y-6">
          <div className="space-y-4">
            {analysisData.dependencies.map((dep, index) => (
              <motion.div
                key={dep.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {dep.name}
                          </h3>
                          <Badge variant="outline">
                            v{dep.version}
                          </Badge>
                          {dep.isOutdated && (
                            <Badge className="bg-orange-500 text-white">
                              Outdated
                            </Badge>
                          )}
                          {dep.hasVulnerabilities && (
                            <Badge className="bg-red-500 text-white">
                              Vulnerable
                            </Badge>
                          )}
                        </div>
                        {dep.description && (
                          <p className="text-gray-600 dark:text-gray-400 mb-2">
                            {dep.description}
                          </p>
                        )}
                        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                          {dep.latestVersion && (
                            <span>Latest: v{dep.latestVersion}</span>
                          )}
                          {dep.license && (
                            <span>License: {dep.license}</span>
                          )}
                          {dep.vulnerabilityCount > 0 && (
                            <span className="text-red-600">
                              {dep.vulnerabilityCount} vulnerabilities
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        {dep.isOutdated && (
                          <Button size="sm" variant="outline" className="text-orange-600 border-orange-200 hover:bg-orange-50">
                            Update
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default CodeAnalysisDashboard
