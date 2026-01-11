"use client"

import { Github, Brain, Code, Headphones, Zap, ArrowRight, Sparkles } from "lucide-react"
import { motion } from "framer-motion"

// React Flow-style feature nodes with better positioning for n8n-style flow
const featureNodes = [
  {
    id: 'input',
    type: 'input',
    position: { x: 0, y: 120 },
    data: { 
      label: 'GitHub Repository',
      icon: Github,
      color: 'from-purple-500 to-purple-600',
      description: 'Connect your repository'
    }
  },
  {
    id: 'analysis',
    type: 'default',
    position: { x: 280, y: 60 },
    data: { 
      label: 'AI Analysis',
      icon: Brain,
      color: 'from-blue-500 to-blue-600',
      description: 'Deep code insights'
    }
  },
  {
    id: 'qa',
    type: 'default',
    position: { x: 280, y: 180 },
    data: { 
      label: 'Code Q&A',
      icon: Code,
      color: 'from-cyan-500 to-cyan-600',
      description: 'Ask questions naturally'
    }
  },
  {
    id: 'transcription',
    type: 'default',
    position: { x: 560, y: 120 },
    data: { 
      label: 'Meeting Transcription',
      icon: Headphones,
      color: 'from-emerald-500 to-emerald-600',
      description: 'AI-powered summaries'
    }
  },
  {
    id: 'insights',
    type: 'output',
    position: { x: 840, y: 120 },
    data: { 
      label: 'AI Insights',
      icon: Zap,
      color: 'from-pink-500 to-pink-600',
      description: 'Actionable results'
    }
  }
]

const edges = [
  { id: 'e1-2', source: 'input', target: 'analysis' },
  { id: 'e1-3', source: 'input', target: 'qa' },
  { id: 'e2-4', source: 'analysis', target: 'transcription' },
  { id: 'e3-4', source: 'qa', target: 'transcription' },
  { id: 'e4-5', source: 'transcription', target: 'insights' }
]

// Enhanced Custom Node Component with n8n-style design
const CustomNode = ({ data }: { data: any }) => {
  const IconComponent = data.icon
  
  return (
    <motion.div
      className="group relative"
      whileHover={{ scale: 1.05 }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Node Card */}
      <div className="relative p-6 rounded-xl border-2 border-gray-200 bg-white shadow-lg hover:shadow-xl transition-all duration-300 min-w-[200px] group-hover:border-purple-300">
        {/* Glow Effect */}
        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        <div className="relative z-10 flex flex-col items-center text-center space-y-3">
          {/* Icon with enhanced styling */}
          <motion.div 
            className={`rounded-lg ${data.color} p-3 shadow-lg group-hover:shadow-xl transition-all duration-300`}
            whileHover={{ rotate: 5, scale: 1.1 }}
          >
            <IconComponent className="h-6 w-6 text-white" />
          </motion.div>
          
          {/* Label */}
          <div className="text-sm font-semibold text-gray-900">{data.label}</div>
          
          {/* Description */}
          <div className="text-xs text-gray-500">{data.description}</div>
        </div>
        
        {/* Connection Points with glow */}
        <div className="absolute -left-2 top-1/2 w-3 h-3 bg-purple-500 rounded-full transform -translate-y-1/2 shadow-lg shadow-purple-500/50" />
        <div className="absolute -right-2 top-1/2 w-3 h-3 bg-purple-500 rounded-full transform -translate-y-1/2 shadow-lg shadow-purple-500/50" />
        
        {/* Floating sparkles */}
        <motion.div
          className="absolute -top-1 -right-1"
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        >
          <Sparkles className="h-4 w-4 text-purple-400" />
        </motion.div>
      </div>
    </motion.div>
  )
}

// Enhanced Flow Visualization Component with n8n-style layout
export const FlowVisualization = () => {
  return (
    <div className="relative w-full h-[600px] bg-gradient-to-br from-slate-50 via-purple-50/30 to-pink-50/30 rounded-3xl border border-gray-200 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(147, 51, 234, 0.3) 1px, transparent 0)`,
            backgroundSize: '30px 30px'
          }} />
        </div>
        
        {/* Floating Orbs */}
        <div className="absolute inset-0">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-4 h-4 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full opacity-20 blur-sm"
              style={{
                left: `${10 + i * 12}%`,
                top: `${20 + (i % 3) * 30}%`
              }}
              animate={{
                y: [0, -30, 0],
                x: [0, 10, 0],
                scale: [1, 1.2, 1],
                opacity: [0.2, 0.4, 0.2]
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                delay: i * 0.5,
                ease: "easeInOut"
              }}
            />
          ))}
        </div>
      </div>
      
      {/* Main Content */}
      <div className="relative z-10 p-8">
        {/* Title */}
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-2">How Victoria AI Works</h3>
          <p className="text-gray-600">From repository to insights in seconds</p>
        </motion.div>
        
        {/* Flow Container with proper centering */}
        <div className="relative flex justify-center items-center h-[400px]">
          {/* Nodes */}
          <div className="relative">
            {featureNodes.map((node, index) => (
              <motion.div
                key={node.id}
                className="absolute"
                style={{ 
                  left: `${node.position.x}px`, 
                  top: `${node.position.y}px` 
                }}
                initial={{ opacity: 0, scale: 0.8, y: 50 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
              >
                <CustomNode data={node.data} />
              </motion.div>
            ))}
            
            {/* Enhanced Edges with n8n-style connections */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ width: '1000px', height: '400px' }}>
              {edges.map((edge, index) => {
                const sourceNode = featureNodes.find(n => n.id === edge.source)
                const targetNode = featureNodes.find(n => n.id === edge.target)
                
                if (!sourceNode || !targetNode) return null
                
                const startX = sourceNode.position.x + 200 + 12 // node width + right connection point
                const startY = sourceNode.position.y + 100 // node height / 2
                const endX = targetNode.position.x - 12 // left connection point
                const endY = targetNode.position.y + 100 // node height / 2
                
                // Create curved path for better flow
                const midX = (startX + endX) / 2
                const path = `M ${startX} ${startY} Q ${midX} ${startY} ${endX} ${endY}`
                
                return (
                  <g key={edge.id}>
                    {/* Glow effect */}
                    <motion.path
                      d={path}
                      stroke="url(#glowGradient)"
                      strokeWidth="6"
                      fill="none"
                      strokeDasharray="8,8"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 0.3 }}
                      transition={{ duration: 1.5, delay: index * 0.3 }}
                    />
                    
                    {/* Main path */}
                    <motion.path
                      d={path}
                      stroke="url(#mainGradient)"
                      strokeWidth="3"
                      fill="none"
                      strokeDasharray="5,5"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.5, delay: index * 0.3 }}
                    />
                    
                    {/* Animated dots along the path */}
                    <motion.circle
                      r="4"
                      fill="url(#dotGradient)"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 2, delay: index * 0.3, repeat: Infinity }}
                      style={{
                        offsetPath: `path("${path}")`,
                        offsetDistance: "0%"
                      }}
                    />
                    
                    {/* Arrow at the end */}
                    <motion.path
                      d={`M ${endX - 15} ${endY - 5} L ${endX} ${endY} L ${endX - 15} ${endY + 5}`}
                      stroke="url(#mainGradient)"
                      strokeWidth="3"
                      fill="none"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.5, delay: index * 0.3 + 1 }}
                    />
                  </g>
                )
              })}
              
              <defs>
                <linearGradient id="glowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#9333ea" stopOpacity="0.8" />
                  <stop offset="50%" stopColor="#ec4899" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.8" />
                </linearGradient>
                <linearGradient id="mainGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#9333ea" />
                  <stop offset="50%" stopColor="#ec4899" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
                <linearGradient id="dotGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#fbbf24" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
        
        {/* Flow Direction Indicator */}
        <motion.div 
          className="absolute bottom-4 right-4 flex items-center gap-2 text-sm text-gray-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.5 }}
        >
          <span>Data Flow</span>
          <motion.div
            animate={{ x: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <ArrowRight className="h-4 w-4" />
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
