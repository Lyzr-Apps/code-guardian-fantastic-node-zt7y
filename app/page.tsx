'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent, type AIAgentResponse } from '@/lib/aiAgent'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import {
  HiShieldCheck,
  HiChartBar,
  HiBolt,
  HiWrench,
  HiCodeBracket,
  HiEye,
  HiChevronDown,
  HiChevronUp,
  HiExclamationTriangle,
  HiExclamationCircle,
  HiInformationCircle,
  HiCheckCircle,
  HiArrowPath,
  HiMagnifyingGlass,
  HiXMark,
  HiCpuChip,
  HiCommandLine,
  HiLockClosed,
  HiAdjustmentsHorizontal,
  HiSparkles
} from 'react-icons/hi2'

// ============ CONSTANTS ============
const AGENT_ID = '69a01d7192d75158491bbb43'
const AGENT_NAME = 'CodeGuard'

// ============ TYPES ============
interface CodeGuardMetrics {
  quality: number
  maintainability: number
  readability: number
  security: number
  performance: number
}

interface CodeGuardIssue {
  severity: string
  category: string
  message: string
  line: string
  suggestion: string
}

interface CodeGuardImprovement {
  title: string
  before: string
  after: string
  explanation: string
}

interface CodeGuardCategoryBreakdown {
  eslint: number
  prettier: number
  typescript: number
  security: number
  performance: number
}

interface CodeGuardResponse {
  overall_score: number
  summary: string
  metrics: CodeGuardMetrics
  issues: CodeGuardIssue[]
  improvements: CodeGuardImprovement[]
  category_breakdown: CodeGuardCategoryBreakdown
}

// ============ SAMPLE DATA ============
const SAMPLE_CODE = `import React, { useState, useEffect } from 'react';

function UserDashboard(props) {
  var users = [];
  const [data, setData] = useState(null);
  let password = "admin123";

  useEffect(() => {
    fetch('http://api.example.com/users')
      .then(res => res.json())
      .then(data => {
        setData(data);
        users = data;
      });
  });

  const handleDelete = (id) => {
    eval("deleteUser(" + id + ")");
  };

  for (var i = 0; i < users.length; i++) {
    console.log(users[i]);
  }

  return (
    <div>
      {data && data.map(user => (
        <div>
          <p>{user.name}</p>
          <p>{user.email}</p>
          <button onClick={() => handleDelete(user.id)}>Delete</button>
          <div dangerouslySetInnerHTML={{__html: user.bio}} />
        </div>
      ))}
    </div>
  );
}`

const SAMPLE_RESULT: CodeGuardResponse = {
  overall_score: 42,
  summary: "The code has several critical security vulnerabilities, poor coding practices, and multiple ESLint violations. Hardcoded credentials, use of eval(), dangerouslySetInnerHTML without sanitization, and missing dependency arrays in useEffect are the most concerning issues. The code needs significant refactoring to meet production standards.",
  metrics: {
    quality: 35,
    maintainability: 45,
    readability: 55,
    security: 20,
    performance: 50
  },
  issues: [
    {
      severity: "critical",
      category: "Security",
      message: "Hardcoded password detected in source code. This is a severe security vulnerability.",
      line: "let password = \"admin123\";",
      suggestion: "Remove hardcoded credentials. Use environment variables or a secure secrets manager instead."
    },
    {
      severity: "critical",
      category: "Security",
      message: "Use of eval() with dynamic input creates a code injection vulnerability.",
      line: "eval(\"deleteUser(\" + id + \")\")",
      suggestion: "Replace eval() with a direct function call: deleteUser(id)"
    },
    {
      severity: "critical",
      category: "Security",
      message: "dangerouslySetInnerHTML used without sanitization, creating XSS vulnerability.",
      line: "<div dangerouslySetInnerHTML={{__html: user.bio}} />",
      suggestion: "Sanitize HTML with DOMPurify before rendering, or use a safe markdown renderer."
    },
    {
      severity: "warning",
      category: "ESLint",
      message: "useEffect is missing dependency array, causing infinite re-renders.",
      line: "useEffect(() => { ... });",
      suggestion: "Add dependency array: useEffect(() => { ... }, [])"
    },
    {
      severity: "warning",
      category: "ESLint",
      message: "Using var instead of const/let. var has function scope which can cause bugs.",
      line: "var users = []; / for (var i = 0; ...)",
      suggestion: "Replace var with const for immutable bindings or let for mutable ones."
    },
    {
      severity: "warning",
      category: "TypeScript",
      message: "Component uses 'props' parameter but has no TypeScript interface defined.",
      line: "function UserDashboard(props)",
      suggestion: "Define a Props interface: interface UserDashboardProps { ... }"
    },
    {
      severity: "warning",
      category: "Performance",
      message: "Fetch call in useEffect without cleanup can cause memory leaks.",
      line: "fetch('http://api.example.com/users')",
      suggestion: "Add an AbortController for cleanup: const controller = new AbortController();"
    },
    {
      severity: "info",
      category: "ESLint",
      message: "Missing key prop on list items rendered with .map().",
      line: "data.map(user => (<div>...</div>))",
      suggestion: "Add a unique key: data.map(user => (<div key={user.id}>...</div>))"
    },
    {
      severity: "info",
      category: "Prettier",
      message: "Inconsistent quote usage. Mix of single and double quotes detected.",
      line: "Multiple lines",
      suggestion: "Configure Prettier to use consistent quotes throughout the project."
    },
    {
      severity: "info",
      category: "Performance",
      message: "console.log statements should be removed for production code.",
      line: "console.log(users[i]);",
      suggestion: "Remove console.log or use a proper logging library."
    }
  ],
  improvements: [
    {
      title: "Replace eval() with direct function call",
      before: "const handleDelete = (id) => {\n  eval(\"deleteUser(\" + id + \")\");\n};",
      after: "const handleDelete = async (id: string) => {\n  await deleteUser(id);\n};",
      explanation: "eval() executes arbitrary code and is a major security risk. Direct function calls are safer, faster, and easier to debug."
    },
    {
      title: "Add TypeScript types and fix useEffect",
      before: "function UserDashboard(props) {\n  var users = [];\n  useEffect(() => {\n    fetch('http://api.example.com/users')\n      .then(res => res.json())\n      .then(data => setData(data));\n  });",
      after: "interface User {\n  id: string;\n  name: string;\n  email: string;\n  bio: string;\n}\n\nfunction UserDashboard(): JSX.Element {\n  const [users, setUsers] = useState<User[]>([]);\n\n  useEffect(() => {\n    const controller = new AbortController();\n    fetch('/api/users', { signal: controller.signal })\n      .then(res => res.json())\n      .then(setUsers)\n      .catch(console.error);\n    return () => controller.abort();\n  }, []);",
      explanation: "Adding TypeScript types catches errors at compile time. The dependency array prevents infinite re-renders, and AbortController handles component unmounting."
    },
    {
      title: "Sanitize user-generated HTML content",
      before: "<div dangerouslySetInnerHTML={{__html: user.bio}} />",
      after: "import DOMPurify from 'dompurify';\n\n<div dangerouslySetInnerHTML={{__html: DOMPurify.sanitize(user.bio)}} />",
      explanation: "Unsanitized HTML from user input can execute malicious scripts (XSS attacks). DOMPurify strips dangerous content while preserving safe HTML."
    }
  ],
  category_breakdown: {
    eslint: 3,
    prettier: 1,
    typescript: 1,
    security: 3,
    performance: 2
  }
}

// ============ LOADING STEPS ============
const LOADING_STEPS = [
  "Parsing code structure...",
  "Checking ESLint rules...",
  "Validating TypeScript types...",
  "Reviewing Prettier formatting...",
  "Scanning for security vulnerabilities...",
  "Analyzing performance patterns...",
  "Computing quality metrics...",
  "Generating improvement suggestions..."
]

// ============ HELPERS ============

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-emerald-400'
  if (score >= 60) return 'text-amber-400'
  return 'text-red-400'
}

function getScoreBg(score: number): string {
  if (score >= 80) return 'bg-emerald-400'
  if (score >= 60) return 'bg-amber-400'
  return 'bg-red-400'
}

function getScoreRingColor(score: number): string {
  if (score >= 80) return 'stroke-emerald-400'
  if (score >= 60) return 'stroke-amber-400'
  return 'stroke-red-400'
}

function getScoreLabel(score: number): string {
  if (score >= 90) return 'Excellent'
  if (score >= 80) return 'Good'
  if (score >= 60) return 'Fair'
  if (score >= 40) return 'Poor'
  return 'Critical'
}

function getSeverityConfig(severity: string): { color: string; bgColor: string; icon: React.ReactNode; label: string } {
  const s = (severity ?? '').toLowerCase()
  if (s === 'critical') return { color: 'text-red-400', bgColor: 'bg-red-500/10 border-red-500/20', icon: <HiExclamationCircle className="w-4 h-4 text-red-400" />, label: 'Critical' }
  if (s === 'warning') return { color: 'text-amber-400', bgColor: 'bg-amber-500/10 border-amber-500/20', icon: <HiExclamationTriangle className="w-4 h-4 text-amber-400" />, label: 'Warning' }
  return { color: 'text-blue-400', bgColor: 'bg-blue-500/10 border-blue-500/20', icon: <HiInformationCircle className="w-4 h-4 text-blue-400" />, label: 'Info' }
}

function getCategoryConfig(category: string): { icon: React.ReactNode; color: string } {
  const c = (category ?? '').toLowerCase()
  if (c === 'eslint') return { icon: <HiAdjustmentsHorizontal className="w-3.5 h-3.5" />, color: 'text-violet-400' }
  if (c === 'prettier') return { icon: <HiSparkles className="w-3.5 h-3.5" />, color: 'text-pink-400' }
  if (c === 'typescript') return { icon: <HiCodeBracket className="w-3.5 h-3.5" />, color: 'text-blue-400' }
  if (c === 'security') return { icon: <HiLockClosed className="w-3.5 h-3.5" />, color: 'text-red-400' }
  if (c === 'performance') return { icon: <HiBolt className="w-3.5 h-3.5" />, color: 'text-amber-400' }
  return { icon: <HiCodeBracket className="w-3.5 h-3.5" />, color: 'text-gray-400' }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-gray-200">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-gray-200">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-gray-100">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm text-gray-300">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm text-gray-300">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-gray-300">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold text-gray-100">{part}</strong> : part
  )
}

function parseResponse(data: unknown): CodeGuardResponse | null {
  if (!data) return null
  let parsed: unknown = data
  if (typeof data === 'string') {
    try {
      parsed = JSON.parse(data)
    } catch {
      return null
    }
  }
  if (typeof parsed === 'object' && parsed !== null) {
    return parsed as CodeGuardResponse
  }
  return null
}

// ============ ERROR BOUNDARY ============
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-950 text-gray-100">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-gray-400 mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-cyan-600 text-white rounded-md text-sm hover:bg-cyan-500 transition-colors">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============ SCORE RING COMPONENT ============
function ScoreRing({ score, size = 140, strokeWidth = 10 }: { score: number; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const safeScore = Math.max(0, Math.min(100, score ?? 0))
  const offset = circumference - (safeScore / 100) * circumference

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="currentColor" strokeWidth={strokeWidth} fill="none" className="text-gray-800" />
        <circle cx={size / 2} cy={size / 2} r={radius} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} className={`${getScoreRingColor(safeScore)} transition-all duration-1000 ease-out`} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-3xl font-bold ${getScoreColor(safeScore)}`}>{safeScore}</span>
        <span className="text-xs text-gray-500 uppercase tracking-wider">{getScoreLabel(safeScore)}</span>
      </div>
    </div>
  )
}

// ============ METRIC CARD COMPONENT ============
function MetricCard({ label, score, icon }: { label: string; score: number; icon: React.ReactNode }) {
  const safeScore = Math.max(0, Math.min(100, score ?? 0))
  return (
    <div className="bg-gray-800/60 rounded-lg border border-gray-700/50 p-4 hover:border-gray-600/70 transition-all duration-200">
      <div className="flex items-center gap-2 mb-3">
        <div className="text-gray-400">{icon}</div>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</span>
      </div>
      <div className="flex items-end gap-2 mb-2">
        <span className={`text-2xl font-bold ${getScoreColor(safeScore)}`}>{safeScore}</span>
        <span className="text-xs text-gray-500 mb-1">/100</span>
      </div>
      <div className="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-1000 ease-out ${getScoreBg(safeScore)}`} style={{ width: `${safeScore}%` }} />
      </div>
    </div>
  )
}

// ============ ISSUE ROW COMPONENT ============
function IssueRow({ issue }: { issue: CodeGuardIssue }) {
  const [expanded, setExpanded] = useState(false)
  const sevConfig = getSeverityConfig(issue?.severity)
  const catConfig = getCategoryConfig(issue?.category)

  return (
    <div className={`border rounded-lg ${sevConfig.bgColor} transition-all duration-200`}>
      <button onClick={() => setExpanded(!expanded)} className="w-full text-left p-3 flex items-start gap-3">
        <div className="mt-0.5 flex-shrink-0">{sevConfig.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`text-xs font-semibold uppercase tracking-wider ${sevConfig.color}`}>{sevConfig.label}</span>
            <span className={`inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded bg-gray-700/60 ${catConfig.color}`}>
              {catConfig.icon}
              {issue?.category ?? 'Unknown'}
            </span>
          </div>
          <p className="text-sm text-gray-200">{issue?.message ?? ''}</p>
          {issue?.line && (
            <code className="text-xs text-gray-400 bg-gray-900/60 px-2 py-0.5 rounded mt-1 inline-block font-mono truncate max-w-full">{issue.line}</code>
          )}
        </div>
        <div className="flex-shrink-0 mt-1 text-gray-500">
          {expanded ? <HiChevronUp className="w-4 h-4" /> : <HiChevronDown className="w-4 h-4" />}
        </div>
      </button>
      {expanded && issue?.suggestion && (
        <div className="px-3 pb-3 ml-7">
          <div className="bg-gray-900/60 rounded-md p-3 border border-gray-700/40">
            <div className="flex items-center gap-1.5 mb-1.5">
              <HiCheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider">Suggestion</span>
            </div>
            <p className="text-sm text-gray-300">{issue.suggestion}</p>
          </div>
        </div>
      )}
    </div>
  )
}

// ============ IMPROVEMENT CARD COMPONENT ============
function ImprovementCard({ improvement }: { improvement: CodeGuardImprovement }) {
  return (
    <div className="bg-gray-800/60 rounded-lg border border-gray-700/50 overflow-hidden">
      <div className="p-4 border-b border-gray-700/50">
        <h4 className="text-sm font-semibold text-gray-100">{improvement?.title ?? 'Improvement'}</h4>
        {improvement?.explanation && (
          <p className="text-xs text-gray-400 mt-1">{improvement.explanation}</p>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-700/50">
        <div className="p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <HiXMark className="w-3.5 h-3.5 text-red-400" />
            <span className="text-xs font-medium text-red-400 uppercase tracking-wider">Before</span>
          </div>
          <ScrollArea className="max-h-40">
            <pre className="text-xs font-mono text-gray-300 bg-red-950/20 rounded p-2 whitespace-pre-wrap break-words border border-red-900/20">{improvement?.before ?? ''}</pre>
          </ScrollArea>
        </div>
        <div className="p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <HiCheckCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider">After</span>
          </div>
          <ScrollArea className="max-h-40">
            <pre className="text-xs font-mono text-gray-300 bg-emerald-950/20 rounded p-2 whitespace-pre-wrap break-words border border-emerald-900/20">{improvement?.after ?? ''}</pre>
          </ScrollArea>
        </div>
      </div>
    </div>
  )
}

// ============ CATEGORY BREAKDOWN BAR ============
function CategoryBreakdown({ breakdown }: { breakdown: CodeGuardCategoryBreakdown | undefined }) {
  if (!breakdown) return null
  const categories = [
    { key: 'eslint', label: 'ESLint', count: breakdown?.eslint ?? 0, color: 'bg-violet-500', textColor: 'text-violet-400' },
    { key: 'prettier', label: 'Prettier', count: breakdown?.prettier ?? 0, color: 'bg-pink-500', textColor: 'text-pink-400' },
    { key: 'typescript', label: 'TypeScript', count: breakdown?.typescript ?? 0, color: 'bg-blue-500', textColor: 'text-blue-400' },
    { key: 'security', label: 'Security', count: breakdown?.security ?? 0, color: 'bg-red-500', textColor: 'text-red-400' },
    { key: 'performance', label: 'Performance', count: breakdown?.performance ?? 0, color: 'bg-amber-500', textColor: 'text-amber-400' },
  ]
  const total = categories.reduce((sum, c) => sum + c.count, 0)

  return (
    <div className="space-y-3">
      {total > 0 && (
        <div className="flex h-3 rounded-full overflow-hidden bg-gray-800">
          {categories.map(cat => cat.count > 0 ? (
            <div key={cat.key} className={`${cat.color} transition-all duration-700`} style={{ width: `${(cat.count / total) * 100}%` }} />
          ) : null)}
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        {categories.map(cat => (
          <div key={cat.key} className="flex items-center gap-2 bg-gray-800/60 rounded-md px-3 py-1.5 border border-gray-700/40">
            <div className={`w-2.5 h-2.5 rounded-full ${cat.color}`} />
            <span className="text-xs text-gray-400">{cat.label}</span>
            <span className={`text-sm font-bold ${cat.textColor}`}>{cat.count}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ============ LOADING OVERLAY ============
function LoadingOverlay() {
  const [stepIndex, setStepIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex(prev => (prev + 1) % LOADING_STEPS.length)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center py-20 gap-6">
      <div className="relative">
        <div className="w-20 h-20 rounded-full border-4 border-gray-700 border-t-cyan-400 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <HiMagnifyingGlass className="w-8 h-8 text-cyan-400" />
        </div>
      </div>
      <div className="text-center space-y-2">
        <h3 className="text-lg font-semibold text-gray-100">Analyzing Your Code</h3>
        <p className="text-sm text-cyan-400 font-mono animate-pulse">{LOADING_STEPS[stepIndex]}</p>
      </div>
      <div className="flex gap-1.5 mt-2">
        {LOADING_STEPS.map((_, i) => (
          <div key={i} className={`w-2 h-2 rounded-full transition-all duration-300 ${i === stepIndex ? 'bg-cyan-400 scale-125' : i < stepIndex ? 'bg-cyan-600' : 'bg-gray-700'}`} />
        ))}
      </div>
    </div>
  )
}

// ============ MAIN PAGE ============
export default function Page() {
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('javascript')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<CodeGuardResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [activeFilter, setActiveFilter] = useState('all')
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('all')
  const [sampleData, setSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const displayResult = sampleData && !result ? SAMPLE_RESULT : result
  const displayCode = sampleData && !code ? SAMPLE_CODE : code

  const charCount = displayCode.length

  const handleAnalyze = useCallback(async () => {
    const codeToAnalyze = displayCode.trim()
    if (!codeToAnalyze) return

    setLoading(true)
    setError(null)
    setResult(null)
    setActiveAgentId(AGENT_ID)

    try {
      const message = `Review the following ${language} code for quality, coding standards, and best practices:\n\n\`\`\`${language}\n${codeToAnalyze}\n\`\`\``
      const response: AIAgentResponse = await callAIAgent(message, AGENT_ID)

      if (response.success) {
        const data = response?.response?.result
        const parsed = parseResponse(data)
        if (parsed) {
          setResult(parsed)
        } else {
          const textContent = response?.response?.message ?? response?.response?.result?.text ?? ''
          if (textContent) {
            setError('The agent returned a text response instead of structured data. Response: ' + String(textContent).slice(0, 500))
          } else {
            setError('Could not parse the agent response. Please try again.')
          }
        }
      } else {
        setError(response?.error ?? 'Analysis failed. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [displayCode, language])

  const handleClear = useCallback(() => {
    setCode('')
    setResult(null)
    setError(null)
    setActiveFilter('all')
    setActiveCategoryFilter('all')
  }, [])

  // Filtered issues
  const allIssues = Array.isArray(displayResult?.issues) ? displayResult.issues : []
  const filteredIssues = allIssues.filter(issue => {
    const sevMatch = activeFilter === 'all' || (issue?.severity ?? '').toLowerCase() === activeFilter
    const catMatch = activeCategoryFilter === 'all' || (issue?.category ?? '') === activeCategoryFilter
    return sevMatch && catMatch
  })

  const criticalCount = allIssues.filter(i => (i?.severity ?? '').toLowerCase() === 'critical').length
  const warningCount = allIssues.filter(i => (i?.severity ?? '').toLowerCase() === 'warning').length
  const infoCount = allIssues.filter(i => (i?.severity ?? '').toLowerCase() === 'info').length
  const improvements = Array.isArray(displayResult?.improvements) ? displayResult.improvements : []

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-950 text-gray-100">
        {/* ====== HEADER ====== */}
        <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <HiShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-100 leading-tight">CodeGuard</h1>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest">Automated Code Review</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-xs text-gray-500">Sample Data</Label>
              <Switch id="sample-toggle" checked={sampleData} onCheckedChange={(checked) => { setSampleData(checked); if (!checked) { setResult(null); } }} />
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* ====== HERO / INPUT SECTION ====== */}
          {!displayResult && !loading && (
            <div className="text-center py-8 space-y-3">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 mb-2">
                <HiShieldCheck className="w-8 h-8 text-cyan-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-100">Automated Code Review for JavaScript & TypeScript</h2>
              <p className="text-sm text-gray-400 max-w-xl mx-auto">Paste your code below to get a comprehensive analysis covering quality metrics, security vulnerabilities, coding standards compliance, and actionable improvement suggestions.</p>
              <div className="flex items-center justify-center gap-4 pt-2 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs text-gray-500"><HiAdjustmentsHorizontal className="w-4 h-4 text-violet-400" /> ESLint Rules</div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500"><HiSparkles className="w-4 h-4 text-pink-400" /> Prettier Formatting</div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500"><HiCodeBracket className="w-4 h-4 text-blue-400" /> TypeScript Best Practices</div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500"><HiLockClosed className="w-4 h-4 text-red-400" /> Security Scanning</div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500"><HiBolt className="w-4 h-4 text-amber-400" /> Performance Analysis</div>
              </div>
            </div>
          )}

          {/* ====== CODE INPUT ====== */}
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <HiCommandLine className="w-5 h-5 text-cyan-400" />
                  <CardTitle className="text-base text-gray-100">Code Input</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <select value={language} onChange={(e) => setLanguage(e.target.value)} className="text-xs bg-gray-800 border border-gray-700 rounded-md px-2 py-1.5 text-gray-300 focus:outline-none focus:ring-1 focus:ring-cyan-500">
                    <option value="javascript">JavaScript</option>
                    <option value="typescript">TypeScript</option>
                  </select>
                  <span className="text-xs text-gray-600">{charCount} chars</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="relative">
                <textarea
                  ref={textareaRef}
                  value={displayCode}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder={`// Paste your ${language === 'typescript' ? 'TypeScript' : 'JavaScript'} code here...\n\nfunction example() {\n  const data = fetchData();\n  return data;\n}`}
                  className="w-full h-64 bg-gray-950 border border-gray-700 rounded-lg p-4 text-sm font-mono text-gray-300 placeholder-gray-600 resize-y focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all"
                  spellCheck={false}
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Button onClick={handleAnalyze} disabled={loading || !displayCode.trim()} className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white border-0 shadow-lg shadow-cyan-500/20">
                  {loading ? (
                    <>
                      <HiArrowPath className="w-4 h-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <HiMagnifyingGlass className="w-4 h-4" />
                      Analyze Code
                    </>
                  )}
                </Button>
                {(code || result) && (
                  <Button variant="ghost" onClick={handleClear} className="text-gray-400 hover:text-gray-200">
                    <HiXMark className="w-4 h-4" />
                    Clear
                  </Button>
                )}
              </div>
              {error && (
                <div className="flex items-start gap-2 bg-red-950/30 border border-red-800/40 rounded-lg p-3">
                  <HiExclamationCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-300">{error}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* ====== LOADING STATE ====== */}
          {loading && <LoadingOverlay />}

          {/* ====== RESULTS ====== */}
          {displayResult && !loading && (
            <div className="space-y-6">
              {/* -- Overall Score + Summary -- */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gray-900 border-gray-800 md:col-span-1">
                  <CardContent className="flex flex-col items-center justify-center py-6">
                    <ScoreRing score={displayResult?.overall_score ?? 0} />
                    <p className="text-xs text-gray-500 mt-3 uppercase tracking-wider">Overall Score</p>
                  </CardContent>
                </Card>
                <Card className="bg-gray-900 border-gray-800 md:col-span-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base text-gray-200">Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {displayResult?.summary ? renderMarkdown(displayResult.summary) : <p className="text-sm text-gray-500">No summary available.</p>}
                    <Separator className="my-4 bg-gray-800" />
                    <div className="flex items-center gap-4 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <HiExclamationCircle className="w-4 h-4 text-red-400" />
                        <span className="text-sm text-gray-300">{criticalCount} Critical</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <HiExclamationTriangle className="w-4 h-4 text-amber-400" />
                        <span className="text-sm text-gray-300">{warningCount} Warnings</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <HiInformationCircle className="w-4 h-4 text-blue-400" />
                        <span className="text-sm text-gray-300">{infoCount} Info</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <HiSparkles className="w-4 h-4 text-emerald-400" />
                        <span className="text-sm text-gray-300">{improvements.length} Improvements</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* -- Metrics Grid -- */}
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <HiChartBar className="w-4 h-4 text-cyan-400" /> Quality Metrics
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  <MetricCard label="Quality" score={displayResult?.metrics?.quality ?? 0} icon={<HiChartBar className="w-4 h-4" />} />
                  <MetricCard label="Maintainability" score={displayResult?.metrics?.maintainability ?? 0} icon={<HiWrench className="w-4 h-4" />} />
                  <MetricCard label="Readability" score={displayResult?.metrics?.readability ?? 0} icon={<HiEye className="w-4 h-4" />} />
                  <MetricCard label="Security" score={displayResult?.metrics?.security ?? 0} icon={<HiLockClosed className="w-4 h-4" />} />
                  <MetricCard label="Performance" score={displayResult?.metrics?.performance ?? 0} icon={<HiBolt className="w-4 h-4" />} />
                </div>
              </div>

              {/* -- Category Breakdown -- */}
              {displayResult?.category_breakdown && (
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base text-gray-200 flex items-center gap-2">
                      <HiCpuChip className="w-5 h-5 text-cyan-400" /> Issue Breakdown by Category
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CategoryBreakdown breakdown={displayResult.category_breakdown} />
                  </CardContent>
                </Card>
              )}

              {/* -- Tabs: Issues + Improvements -- */}
              <Tabs defaultValue="issues" className="w-full">
                <TabsList className="bg-gray-800/80 border border-gray-700/50">
                  <TabsTrigger value="issues" className="data-[state=active]:bg-gray-700 data-[state=active]:text-cyan-400">
                    <HiExclamationTriangle className="w-4 h-4 mr-1.5" />
                    Issues ({allIssues.length})
                  </TabsTrigger>
                  <TabsTrigger value="improvements" className="data-[state=active]:bg-gray-700 data-[state=active]:text-emerald-400">
                    <HiSparkles className="w-4 h-4 mr-1.5" />
                    Improvements ({improvements.length})
                  </TabsTrigger>
                </TabsList>

                {/* --- Issues Tab --- */}
                <TabsContent value="issues">
                  <Card className="bg-gray-900 border-gray-800">
                    <CardHeader className="pb-3">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <CardTitle className="text-base text-gray-200">Issues Found</CardTitle>
                        <div className="flex flex-wrap gap-1.5">
                          {/* Severity filters */}
                          {[
                            { key: 'all', label: 'All', count: allIssues.length },
                            { key: 'critical', label: 'Critical', count: criticalCount },
                            { key: 'warning', label: 'Warning', count: warningCount },
                            { key: 'info', label: 'Info', count: infoCount },
                          ].map(f => (
                            <button key={f.key} onClick={() => setActiveFilter(f.key)} className={`text-xs px-2.5 py-1 rounded-full border transition-all ${activeFilter === f.key ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300' : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'}`}>
                              {f.label} ({f.count})
                            </button>
                          ))}
                        </div>
                      </div>
                      {/* Category filter */}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {['all', 'ESLint', 'Prettier', 'TypeScript', 'Security', 'Performance'].map(cat => {
                          const catConfig = cat === 'all' ? null : getCategoryConfig(cat)
                          return (
                            <button key={cat} onClick={() => setActiveCategoryFilter(cat)} className={`text-xs px-2 py-1 rounded-md border transition-all flex items-center gap-1 ${activeCategoryFilter === cat ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300' : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'}`}>
                              {catConfig && catConfig.icon}
                              {cat === 'all' ? 'All Categories' : cat}
                            </button>
                          )
                        })}
                      </div>
                    </CardHeader>
                    <CardContent>
                      {filteredIssues.length === 0 ? (
                        <div className="text-center py-8">
                          <HiCheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                          <p className="text-sm text-gray-400">{allIssues.length === 0 ? 'No issues found. Your code looks clean!' : 'No issues match the current filter.'}</p>
                        </div>
                      ) : (
                        <ScrollArea className="max-h-[600px]">
                          <div className="space-y-2 pr-2">
                            {filteredIssues.map((issue, idx) => (
                              <IssueRow key={idx} issue={issue} />
                            ))}
                          </div>
                        </ScrollArea>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* --- Improvements Tab --- */}
                <TabsContent value="improvements">
                  <Card className="bg-gray-900 border-gray-800">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base text-gray-200">Suggested Improvements</CardTitle>
                      <CardDescription className="text-gray-500">Before and after code comparisons with explanations</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {improvements.length === 0 ? (
                        <div className="text-center py-8">
                          <HiCheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                          <p className="text-sm text-gray-400">No improvement suggestions at this time.</p>
                        </div>
                      ) : (
                        <ScrollArea className="max-h-[700px]">
                          <div className="space-y-4 pr-2">
                            {improvements.map((imp, idx) => (
                              <ImprovementCard key={idx} improvement={imp} />
                            ))}
                          </div>
                        </ScrollArea>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          )}

          {/* ====== AGENT INFO ====== */}
          <Card className="bg-gray-900/60 border-gray-800/60">
            <CardContent className="py-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 flex items-center justify-center">
                    <HiShieldCheck className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-300">{AGENT_NAME}</p>
                    <p className="text-[10px] text-gray-600 font-mono">{AGENT_ID}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-cyan-400 animate-pulse' : 'bg-emerald-500'}`} />
                  <span className="text-xs text-gray-500">{activeAgentId ? 'Analyzing...' : 'Ready'}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </ErrorBoundary>
  )
}
