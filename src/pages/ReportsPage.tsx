import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../config/supabase'
import { QualificationEvaluation, ClosingEvaluation } from '../types'
import {
  parseJSON, formatDate, scoreTextColor, scoreBackgroundColor,
  statusBgColor, booleanToStatus,
} from '../lib/utils'
import Badge from '../components/Badge'
import LoadingSkeleton from '../components/LoadingSkeleton'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ComposedChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'

// ── Animated counter for KPI cards ──────────────────────────────────────────
function useAnimatedCounter(target: number, duration = 700): number {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (target === 0) { setCount(0); return }
    const start = performance.now()
    let rafId: number
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      setCount(Math.round(target * eased * 10) / 10)
      if (t < 1) rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [target, duration])
  return count
}

// ── Constants ────────────────────────────────────────────────────────────────
const CHART_COLORS = ['#3B82F6', '#F59E0B', '#EC4899', '#8B5CF6', '#10B981', '#EF4444', '#06B6D4', '#F97316']

const TOOLTIP_STYLE = {
  background: 'rgba(255,255,255,0.96)',
  backdropFilter: 'blur(8px)',
  border: '1px solid rgba(0,0,0,0.08)',
  borderRadius: '8px',
  boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
  fontSize: '12px',
}

const QUAL_STAGE_LABELS: Record<string, string> = {
  opening_authority_frame: 'Opening & Authority Frame',
  motivation_discovery: 'Motivation Discovery',
  property_fact_verification: 'Property Fact Verification',
  deal_killer_identification: 'Deal Killer ID',
  price_expectation_capture: 'Price Expectation',
  qualification_decision_next_step: 'Qual Decision',
  objection_handling: 'Objection Handling',
}

const CLOSING_STAGE_LABELS: Record<string, string> = {
  reopen_rapport: 'Reopen Rapport',
  motivation_recap: 'Motivation Recap',
  market_context_framing: 'Market Context',
  shift_blame_negative_loop: 'Shift Blame',
  offer_presentation: 'Offer Presentation',
  magic_alignment_question: 'Magic Alignment Q',
  closers_pivot: "Closer's Pivot",
  contract_close_live_drafting: 'Live Drafting',
  the_loop: 'The Loop',
  handling_no: 'Handling No',
  lock_in_after_yes: 'Lock In After Yes',
  objection_handling: 'Objection Handling',
}

function scorePillClass(score: number): string {
  if (score >= 8) return 'score-pill-green'
  if (score >= 5) return 'score-pill-amber'
  return 'score-pill-red'
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function ReportsPage() {
  const [qualEvals, setQualEvals] = useState<QualificationEvaluation[]>([])
  const [closingEvals, setClosingEvals] = useState<ClosingEvaluation[]>([])
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState('30d')
  const [activeTab, setActiveTab] = useState<'overview' | 'coaching' | 'pipeline' | 'calls'>('overview')
  const [activeView, setActiveView] = useState<'dashboard' | 'call-detail'>('dashboard')
  const [selectedCall, setSelectedCall] = useState<{ type: 'qualification' | 'closing'; id: string } | null>(null)
  const [callSearch, setCallSearch] = useState('')
  const [callTypeFilter, setCallTypeFilter] = useState<'all' | 'qualification' | 'closing'>('all')

  useEffect(() => { fetchAllEvaluations() }, [dateRange])

  async function fetchAllEvaluations() {
    setLoading(true)
    try {
      let qualQ = supabase.from('qualification_evaluations').select('*').order('created_at', { ascending: false })
      let closeQ = supabase.from('closing_call_evaluations').select('*').order('created_at', { ascending: false })
      if (dateRange !== 'all') {
        const d = new Date()
        d.setDate(d.getDate() - (dateRange === '7d' ? 7 : 30))
        const cutoff = d.toISOString()
        qualQ = qualQ.gte('created_at', cutoff)
        closeQ = closeQ.gte('created_at', cutoff)
      }
      const [{ data: qualData, error: qualErr }, { data: closingData, error: closeErr }] = await Promise.all([qualQ, closeQ])
      if (qualErr) throw qualErr
      if (closeErr) throw closeErr
      setQualEvals((qualData || []).map(item => ({
        ...item,
        stage_evaluation: parseJSON(item.stage_evaluation, {}),
        seller_intelligence: parseJSON(item.seller_intelligence, {}),
        deal_analysis: parseJSON(item.deal_analysis, {}),
        crm_checklist: parseJSON(item.crm_checklist, {}),
        summary: parseJSON(item.summary, {}),
      })))
      setClosingEvals((closingData || []).map(item => ({
        ...item,
        stage_evaluation: parseJSON(item.stage_evaluation, {}),
        offer_structure_analysis: parseJSON(item.offer_structure_analysis, {}),
        negotiation_analysis: parseJSON(item.negotiation_analysis, {}),
        deal_outcome: parseJSON(item.deal_outcome, {}),
        summary: parseJSON(item.summary, {}),
      })))
    } finally { setLoading(false) }
  }

  // ── KPI Metrics ─────────────────────────────────────────────────────────────
  const kpi = useMemo(() => {
    const totalCalls = qualEvals.length + closingEvals.length
    const avgQualScore = qualEvals.length > 0
      ? qualEvals.reduce((s, e) => s + Math.min(e.summary?.script_adherence_score || 0, 10), 0) / qualEvals.length : 0
    const avgClosingScore = closingEvals.length > 0
      ? closingEvals.reduce((s, e) => s + Math.min(e.summary?.closing_execution_score || 0, 10), 0) / closingEvals.length : 0
    const contractsSigned = closingEvals.filter(e => e.deal_outcome?.contract_signed_on_call).length
    const avgCrmScore = qualEvals.length > 0
      ? qualEvals.reduce((s, e) => s + Math.min(e.crm_checklist?.crm_completion_score || 0, 10), 0) / qualEvals.length : 0
    const highProbDeals = qualEvals.filter(e => e.deal_analysis?.deal_probability?.toLowerCase() === 'high').length
      + closingEvals.filter(e => e.summary?.deal_probability?.toLowerCase() === 'high').length
    const conversionRate = closingEvals.length > 0 ? (contractsSigned / closingEvals.length) * 100 : 0
    return { totalCalls, avgQualScore, avgClosingScore, contractsSigned, avgCrmScore, highProbDeals, conversionRate }
  }, [qualEvals, closingEvals])

  const animTotal    = useAnimatedCounter(kpi.totalCalls)
  const animQual     = useAnimatedCounter(kpi.avgQualScore)
  const animClosing  = useAnimatedCounter(kpi.avgClosingScore)
  const animContracts = useAnimatedCounter(kpi.contractsSigned)
  const animCrm      = useAnimatedCounter(kpi.avgCrmScore)
  const animHighProb = useAnimatedCounter(kpi.highProbDeals)

  // ── Score Trend ─────────────────────────────────────────────────────────────
  const scoreTrendData = useMemo(() => {
    const byDate: Record<string, { qual: number[]; closing: number[] }> = {}
    qualEvals.forEach(e => {
      const day = e.created_at.slice(0, 10)
      if (!byDate[day]) byDate[day] = { qual: [], closing: [] }
      byDate[day].qual.push(e.summary?.script_adherence_score || 0)
    })
    closingEvals.forEach(e => {
      const day = e.created_at.slice(0, 10)
      if (!byDate[day]) byDate[day] = { qual: [], closing: [] }
      byDate[day].closing.push(e.summary?.closing_execution_score || 0)
    })
    return Object.entries(byDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, data]) => ({
        date: new Date(date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        qualScore: data.qual.length ? +(data.qual.reduce((a, b) => a + b, 0) / data.qual.length).toFixed(1) : null,
        closingScore: data.closing.length ? +(data.closing.reduce((a, b) => a + b, 0) / data.closing.length).toFixed(1) : null,
      }))
  }, [qualEvals, closingEvals])

  // ── Stage Radar Data ─────────────────────────────────────────────────────────
  const qualStageRadarData = useMemo(() => {
    const keys = [
      { key: 'opening_authority_frame', label: 'Opening' },
      { key: 'motivation_discovery', label: 'Motivation' },
      { key: 'property_fact_verification', label: 'Property' },
      { key: 'deal_killer_identification', label: 'Deal Killers' },
      { key: 'price_expectation_capture', label: 'Price' },
      { key: 'qualification_decision_next_step', label: 'Decision' },
      { key: 'objection_handling', label: 'Objections' },
    ]
    return keys.map(({ key, label }) => {
      const scores = qualEvals.map(e => e.stage_evaluation?.[key]?.score || 0).filter(s => s > 0)
      return { stage: label, avgScore: scores.length ? +(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : 0, fullMark: 10 }
    })
  }, [qualEvals])

  const closingStageRadarData = useMemo(() => {
    const keys = [
      { key: 'reopen_rapport', label: 'Rapport' },
      { key: 'motivation_recap', label: 'Motivation' },
      { key: 'market_context_framing', label: 'Market' },
      { key: 'offer_presentation', label: 'Offer' },
      { key: 'magic_alignment_question', label: 'Alignment' },
      { key: 'closers_pivot', label: 'Pivot' },
      { key: 'the_loop', label: 'The Loop' },
      { key: 'handling_no', label: 'Handle No' },
    ]
    return keys.map(({ key, label }) => {
      const scores = closingEvals.map(e => e.stage_evaluation?.[key]?.score || 0).filter(s => s > 0)
      return { stage: label, avgScore: scores.length ? +(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : 0, fullMark: 10 }
    })
  }, [closingEvals])

  // ── Leaderboard (fixed: null not 'N/A') ─────────────────────────────────────
  const leaderboardData = useMemo(() => {
    type Stats = { name: string; totalCalls: number; qualScores: number[]; closingScores: number[]; contractsSigned: number }
    const map = new Map<string, Stats>()
    const get = (name: string) => {
      if (!map.has(name)) map.set(name, { name, totalCalls: 0, qualScores: [], closingScores: [], contractsSigned: 0 })
      return map.get(name)!
    }
    qualEvals.forEach(e => { const s = get(e.caller_name); s.totalCalls++; if (e.summary?.script_adherence_score) s.qualScores.push(e.summary.script_adherence_score) })
    closingEvals.forEach(e => { const s = get(e.caller_name); s.totalCalls++; if (e.summary?.closing_execution_score) s.closingScores.push(e.summary.closing_execution_score); if (e.deal_outcome?.contract_signed_on_call) s.contractsSigned++ })
    return Array.from(map.values()).map(s => ({
      name: s.name,
      totalCalls: s.totalCalls,
      contractsSigned: s.contractsSigned,
      avgQualScore: s.qualScores.length > 0 ? parseFloat((s.qualScores.reduce((a, b) => a + b, 0) / s.qualScores.length).toFixed(1)) : null,
      avgClosingScore: s.closingScores.length > 0 ? parseFloat((s.closingScores.reduce((a, b) => a + b, 0) / s.closingScores.length).toFixed(1)) : null,
    })).sort((a, b) => b.totalCalls - a.totalCalls)
  }, [qualEvals, closingEvals])

  // ── Deal Pipeline ────────────────────────────────────────────────────────────
  const dealPipelineData = useMemo(() => {
    const d = { high: 0, medium: 0, low: 0, very_low: 0 }
    const add = (p: string | undefined) => {
      if (p === 'high') d.high++
      else if (p === 'medium') d.medium++
      else if (p === 'low') d.low++
      else if (p === 'very_low') d.very_low++
    }
    qualEvals.forEach(e => add(e.deal_analysis?.deal_probability?.toLowerCase()))
    closingEvals.forEach(e => add(e.summary?.deal_probability?.toLowerCase()))
    return [
      { name: 'High', value: d.high, color: '#10B981', darkColor: '#059669' },
      { name: 'Medium', value: d.medium, color: '#F59E0B', darkColor: '#D97706' },
      { name: 'Low', value: d.low, color: '#EF4444', darkColor: '#DC2626' },
      { name: 'Very Low', value: d.very_low, color: '#8B5CF6', darkColor: '#7C3AED' },
    ].filter(x => x.value > 0)
  }, [qualEvals, closingEvals])

  // ── Action Distribution ──────────────────────────────────────────────────────
  const actionChartData = useMemo(() => {
    const counts: Record<string, number> = {}
    qualEvals.forEach(e => { const a = e.summary?.recommended_next_action || 'OTHER'; counts[a] = (counts[a] || 0) + 1 })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [qualEvals])

  // ── Negotiation Win Rates ───────────────────────────────────────────────────
  const negotiationMetrics = useMemo(() => {
    if (!closingEvals.length) return []
    const total = closingEvals.length
    const calc = (key: string) => Math.round((closingEvals.filter(e => e.negotiation_analysis?.[key] === true).length / total) * 100)
    return [
      { metric: 'Floor Identified', rate: calc('seller_floor_identified') },
      { metric: 'Blame Shifted', rate: calc('blame_shifted_to_market') },
      { metric: 'Silence Used', rate: calc('silence_leverage_used') },
      { metric: 'Control Kept', rate: calc('caller_maintained_control') },
      { metric: 'No Capitulation', rate: 100 - calc('price_capitulation_observed') },
    ]
  }, [closingEvals])

  // ── AI Coaching Insights ─────────────────────────────────────────────────────
  const coachingInsights = useMemo(() => {
    const sc: Record<string, number> = {}, wc: Record<string, number> = {}, fi: string[] = []
    closingEvals.forEach(e => {
      e.summary?.strengths?.forEach(s => { sc[s] = (sc[s] || 0) + 1 })
      e.summary?.weaknesses?.forEach(w => { wc[w] = (wc[w] || 0) + 1 })
      e.summary?.coaching_feedback?.forEach(f => fi.push(f))
    })
    return {
      topStrengths: Object.entries(sc).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([text, count]) => ({ text, count })),
      topWeaknesses: Object.entries(wc).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([text, count]) => ({ text, count })),
      uniqueFeedback: [...new Set(fi)].slice(0, 8),
    }
  }, [closingEvals])

  // ── Improvement Suggestions (missing script elements) ───────────────────────
  const improvementSuggestions = useMemo(() => {
    const missing: Record<string, number> = {}
    qualEvals.forEach(e => {
      Object.values(e.stage_evaluation || {}).forEach(stage => {
        stage.missing_elements?.forEach(el => { missing[el] = (missing[el] || 0) + 1 })
      })
    })
    return Object.entries(missing).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([text, count]) => ({ text, count }))
  }, [qualEvals])

  // ── Risk Factors ─────────────────────────────────────────────────────────────
  const topRisks = useMemo(() => {
    const rf: Record<string, number> = {}
    qualEvals.forEach(e => { e.deal_analysis?.risk_factors?.forEach(r => { rf[r] = (rf[r] || 0) + 1 }) })
    return Object.entries(rf).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([risk, count]) => ({ risk, count }))
  }, [qualEvals])


  // ── Unified Call List ─────────────────────────────────────────────────────────
  const unifiedCallList = useMemo(() => {
    const q = qualEvals.map(e => ({ id: e.id, type: 'qualification' as const, date: e.created_at, caller: e.caller_name, contact: e.number, score: Math.min(e.summary?.script_adherence_score || 0, 10), callType: 'Qualification', status: e.completion_status, extra: e.summary?.recommended_next_action || '' }))
    const c = closingEvals.map(e => ({ id: e.id, type: 'closing' as const, date: e.created_at, caller: e.caller_name, contact: e.number, score: Math.min(e.summary?.closing_execution_score || 0, 10), callType: 'Closing', status: e.completion_status, extra: e.deal_outcome?.outcome || '' }))
    return [...q, ...c].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [qualEvals, closingEvals])

  const filteredCallList = useMemo(() => unifiedCallList.filter(c => {
    const ms = !callSearch || (c.caller || '').toLowerCase().includes(callSearch.toLowerCase()) || String(c.contact || '').includes(callSearch)
    const mt = callTypeFilter === 'all' || c.type === callTypeFilter
    return ms && mt
  }), [unifiedCallList, callSearch, callTypeFilter])

  const selectedEval = useMemo(() => {
    if (!selectedCall) return null
    if (selectedCall.type === 'qualification') return qualEvals.find(e => e.id === selectedCall.id) || null
    return closingEvals.find(e => e.id === selectedCall.id) || null
  }, [selectedCall, qualEvals, closingEvals])

  // Expanded stage tracking for call detail
  const [expandedStage, setExpandedStage] = useState<string | null>(null)

  // ── Call Detail View ─────────────────────────────────────────────────────────
  function CallDetailView() {
    if (!selectedEval || !selectedCall) return null
    const isQual = selectedCall.type === 'qualification'
    const qual = isQual ? selectedEval as QualificationEvaluation : null
    const closing = !isQual ? selectedEval as ClosingEvaluation : null
    const score = isQual ? qual?.summary?.script_adherence_score || 0 : closing?.summary?.closing_execution_score || 0
    const stages = Object.entries(selectedEval.stage_evaluation || {})
    const stageLabels = isQual ? QUAL_STAGE_LABELS : CLOSING_STAGE_LABELS

    return (
      <div className="space-y-5">
        {/* Call Header */}
        <div className="glass-card p-6">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center font-bold text-xl ${scoreBackgroundColor(score)} ${scoreTextColor(score)}`}>
                {score.toFixed(1)}
              </div>
              <div>
                <h2 className="text-xl font-bold text-apple-primary">{selectedEval.caller_name}</h2>
                <p className="text-apple-secondary text-sm">{selectedEval.number}</p>
                <p className="text-apple-secondary text-xs mt-0.5">{formatDate(selectedEval.created_at)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`badge ${statusBgColor(selectedEval.completion_status)} text-apple-secondary`}>{selectedEval.completion_status}</span>
              <span className={`badge ${isQual ? 'bg-blue-50 text-apple-blue' : 'bg-purple-50 text-purple-600'}`}>{isQual ? 'Qualification' : 'Closing'}</span>
              <span className={`badge ${scoreBackgroundColor(score)} ${scoreTextColor(score)}`}>{score >= 8 ? 'Strong' : score >= 5 ? 'Average' : 'Needs Work'}</span>
            </div>
          </div>
        </div>

        {/* Scorecard — Collapsible Stages */}
        <div className="chart-card">
          <h3 className="section-heading">Stage Scorecard</h3>
          <div className="space-y-1.5">
            {stages.map(([key, stage]) => {
              const isExpanded = expandedStage === key
              return (
                <div key={key} className="border border-gray-100 rounded-apple-sm overflow-hidden hover:border-gray-200 transition-colors">
                  {/* Stage Header — Always Visible */}
                  <button
                    onClick={() => setExpandedStage(isExpanded ? null : key)}
                    className="w-full flex items-center justify-between p-3.5 bg-apple-surface hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1 text-left">
                      <div className={`score-pill ${scorePillClass(stage.score)}`}>{stage.score}</div>
                      <span className="font-semibold text-apple-primary text-sm">{stageLabels[key] || key}</span>
                    </div>
                    <span className={`text-lg text-apple-secondary transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                      ▼
                    </span>
                  </button>

                  {/* Stage Details — Expandable */}
                  {isExpanded && (
                    <div className="p-4 bg-white border-t border-gray-100 space-y-3">
                      <div>
                        <p className="text-xs text-apple-secondary mb-1.5">Observations:</p>
                        <p className="text-sm text-apple-primary leading-relaxed">{stage.observations || '—'}</p>
                      </div>

                      {stage.missing_elements && stage.missing_elements.length > 0 && (
                        <div>
                          <p className="text-xs text-apple-secondary mb-1.5">Missing Elements:</p>
                          <div className="flex flex-wrap gap-2">
                            {stage.missing_elements.map((el, i) => (
                              <span key={i} className="text-xs px-2.5 py-1.5 bg-red-50 text-apple-red rounded-apple-sm font-medium border border-red-100">
                                ⚠ {el}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {!stage.missing_elements || stage.missing_elements.length === 0 && (
                        <div className="p-2.5 bg-green-50 rounded-apple-sm border border-green-100">
                          <p className="text-sm text-apple-green font-medium">✓ No missing elements detected</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Script Compliance Checklist — qual only */}
        {qual && (
          <div className="chart-card">
            <h3 className="section-heading">Script Compliance Checklist</h3>

            {/* Overall Score */}
            <div className="mb-5 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-apple-sm border border-blue-100 space-y-3">
              {(() => {
                const crm = qual.crm_checklist || {}
                const checklistItems = [
                  'rapport_built', 'motive_understood', 'callback_scheduled',
                  'deal_killers_noted', 'property_facts_collected', 'price_expectation_captured'
                ]
                const completedCount = checklistItems.filter(key => {
                  const val = crm[key]
                  return val === true || val === 'true' || val === 'Yes'
                }).length
                const calculatedScore = (completedCount / 6) * 10
                return (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-apple-secondary mb-1">Overall CRM Completion</p>
                        <p className={`text-3xl font-bold ${scoreTextColor(calculatedScore)}`}>
                          {Math.round(calculatedScore)}<span className="text-lg text-apple-secondary">/10</span>
                        </p>
                      </div>
                      <span className={`px-3 py-1.5 rounded-full font-semibold text-xs whitespace-nowrap ${
                        calculatedScore >= 8 ? 'bg-green-100 text-apple-green' :
                        calculatedScore >= 5 ? 'bg-amber-100 text-apple-amber' :
                        'bg-red-100 text-apple-red'
                      }`}>
                        {calculatedScore >= 8 ? 'Strong' : calculatedScore >= 5 ? 'Average' : 'Needs Work'}
                      </span>
                    </div>
                    <div className="w-full bg-white rounded-full h-3 border border-gray-200 overflow-hidden">
                      <div
                        className="h-3 rounded-full transition-all duration-500"
                        style={{
                          width: `${(calculatedScore / 10) * 100}%`,
                          background: calculatedScore >= 8 ? '#34C759' : calculatedScore >= 5 ? '#FF9500' : '#FF3B30',
                        }}
                      />
                    </div>
                  </>
                )
              })()}
            </div>

            {/* Checklist Items */}
            <div className="space-y-2">
              {[
                { key: 'rapport_built', label: 'Rapport Built', desc: 'Did the caller establish good rapport?' },
                { key: 'motive_understood', label: 'Motive Understood', desc: 'Was the seller\'s motivation clearly understood?' },
                { key: 'callback_scheduled', label: 'Callback Scheduled', desc: 'Was a callback scheduled if needed?' },
                { key: 'deal_killers_noted', label: 'Deal Killers Identified', desc: 'Were any deal killers noted?' },
                { key: 'property_facts_collected', label: 'Property Facts Collected', desc: 'Were key property details obtained?' },
                { key: 'price_expectation_captured', label: 'Price Expectation Captured', desc: 'Was the seller\'s price expectation documented?' },
              ].map(({ key, label, desc }) => {
                const val = qual.crm_checklist?.[key]
                const ok = val === true || val === 'true' || val === 'Yes' || booleanToStatus(val as boolean) === 'Yes'
                return (
                  <div key={key} className={`flex items-start gap-3 p-3 rounded-apple-sm border transition-all ${
                    ok
                      ? 'bg-green-50 border-green-200 hover:bg-green-100'
                      : 'bg-red-50 border-red-200 hover:bg-red-100'
                  }`}>
                    <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-white mt-0.5 ${
                      ok ? 'bg-apple-green' : 'bg-apple-red'
                    }`}>
                      {ok ? '✓' : '✗'}
                    </div>
                    <div className="flex-1">
                      <p className={`font-semibold text-sm ${ok ? 'text-apple-green' : 'text-apple-red'}`}>{label}</p>
                      <p className="text-xs text-apple-secondary mt-0.5">{desc}</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap ${
                      ok ? 'bg-green-200 text-apple-green' : 'bg-red-200 text-apple-red'
                    }`}>
                      {ok ? 'Completed' : 'Missing'}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* AI Feedback */}
        <div className="chart-card">
          <h3 className="section-heading">AI Feedback</h3>
          {closing && (
            <>
              {(closing.summary?.strengths?.length ?? 0) > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-semibold text-apple-green mb-2">Strengths</p>
                  <div className="flex flex-wrap gap-2">
                    {closing.summary.strengths.map((s, i) => <span key={i} className="insight-chip-strength">✓ {s}</span>)}
                  </div>
                </div>
              )}
              {(closing.summary?.weaknesses?.length ?? 0) > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-semibold text-apple-red mb-2">Areas to Improve</p>
                  <div className="flex flex-wrap gap-2">
                    {closing.summary.weaknesses.map((w, i) => <span key={i} className="insight-chip-weakness">⚠ {w}</span>)}
                  </div>
                </div>
              )}
              {(closing.summary?.coaching_feedback?.length ?? 0) > 0 && (
                <div>
                  <p className="text-sm font-semibold text-apple-secondary mb-2">Coaching Notes</p>
                  <ul className="space-y-2">
                    {closing.summary.coaching_feedback.map((f, i) => (
                      <li key={i} className="flex gap-2 text-sm text-apple-primary p-2 bg-blue-50 rounded-apple-sm">
                        <span className="text-apple-blue shrink-0 font-bold">→</span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
          {qual && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between p-3 bg-apple-surface rounded-apple-sm">
                <span className="text-sm text-apple-secondary">Rapport Quality</span>
                <span className="text-sm font-medium text-apple-primary">{qual.summary?.rapport_quality}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-apple-surface rounded-apple-sm">
                <span className="text-sm text-apple-secondary">Recommended Action</span>
                <Badge variant="action" value={qual.summary?.recommended_next_action} />
              </div>
              <div className="p-3 bg-apple-surface rounded-apple-sm">
                <p className="text-xs text-apple-secondary mb-1">Action Rationale</p>
                <p className="text-sm text-apple-primary">{qual.summary?.action_rationale}</p>
              </div>
              <div className="flex items-center justify-between p-3 bg-apple-surface rounded-apple-sm">
                <span className="text-sm text-apple-secondary">Script Adherence Confidence</span>
                <span className="text-sm font-medium text-apple-primary">{qual.summary?.script_adherence_confidence}</span>
              </div>
            </div>
          )}
        </div>

        {/* Improvement Suggestions */}
        <div className="chart-card">
          <h3 className="section-heading">Improvement Suggestions</h3>
          {isQual && qual ? (
            <div className="space-y-3">
              {Object.entries(qual.stage_evaluation || {})
                .filter(([, s]) => s.score < 7 && s.missing_elements && s.missing_elements.length > 0)
                .map(([key, stage]) => (
                  <div key={key} className="p-3 border-l-3 border-apple-amber bg-amber-50 rounded-r-apple-sm" style={{ borderLeftWidth: '3px' }}>
                    <p className="text-sm font-semibold text-apple-primary mb-1.5">{QUAL_STAGE_LABELS[key] || key} — Score: {stage.score}/10</p>
                    <ul className="space-y-0.5">
                      {stage.missing_elements!.map((el, i) => (
                        <li key={i} className="text-sm text-apple-secondary">• {el}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              {Object.entries(qual.stage_evaluation || {}).filter(([, s]) => s.score < 7 && s.missing_elements && s.missing_elements.length > 0).length === 0 && (
                <p className="text-apple-secondary text-sm">No major script gaps detected.</p>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {closing?.summary?.weaknesses?.map((w, i) => (
                <div key={i} className="p-3 bg-red-50 rounded-apple-sm" style={{ borderLeftWidth: '3px', borderLeftColor: '#FF3B30', borderLeftStyle: 'solid' }}>
                  <p className="text-sm text-apple-primary">• Focus on: <strong>{w}</strong></p>
                </div>
              ))}
              {(!closing?.summary?.weaknesses || closing.summary.weaknesses.length === 0) && (
                <p className="text-apple-secondary text-sm">No improvement areas identified.</p>
              )}
            </div>
          )}
        </div>

        {/* Deal Analysis (qual) */}
        {qual && (
          <div className="chart-card">
            <h3 className="section-heading">Deal Analysis</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 bg-apple-surface rounded-apple-sm">
                <p className="text-xs text-apple-secondary mb-1.5">Deal Probability</p>
                <Badge variant="deal-probability" value={qual.deal_analysis?.deal_probability || 'unknown'} />
              </div>
              <div className="p-3 bg-apple-surface rounded-apple-sm">
                <p className="text-xs text-apple-secondary mb-1.5">Seller Urgency</p>
                <p className="text-sm font-medium text-apple-primary">{qual.seller_intelligence?.urgency_level || '—'}</p>
              </div>
              {qual.deal_analysis?.recommended_closing_frame && (
                <div className="col-span-full p-3 bg-blue-50 rounded-apple-sm">
                  <p className="text-xs text-apple-secondary mb-1">Recommended Closing Frame</p>
                  <p className="text-sm text-apple-primary">{qual.deal_analysis.recommended_closing_frame}</p>
                </div>
              )}
              {qual.deal_analysis?.risk_factors?.length > 0 && (
                <div className="col-span-full">
                  <p className="text-xs text-apple-secondary mb-2">Risk Factors</p>
                  <div className="flex flex-wrap gap-1.5">
                    {qual.deal_analysis.risk_factors.map((r, i) => <span key={i} className="badge badge-red text-xs">{r}</span>)}
                  </div>
                </div>
              )}
              {qual.deal_analysis?.deal_killers_confirmed?.length > 0 && (
                <div className="col-span-full">
                  <p className="text-xs text-apple-secondary mb-2">Deal Killers Confirmed</p>
                  <div className="flex flex-wrap gap-1.5">
                    {qual.deal_analysis.deal_killers_confirmed.map((k, i) => <span key={i} className="badge badge-red text-xs font-bold">{k}</span>)}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Negotiation & Outcome (closing) */}
        {closing && (
          <div className="chart-card">
            <h3 className="section-heading">Negotiation & Outcome</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                {[
                  { key: 'seller_floor_identified', label: 'Floor Identified' },
                  { key: 'blame_shifted_to_market', label: 'Blame Shifted' },
                  { key: 'silence_leverage_used', label: 'Silence Used' },
                  { key: 'caller_maintained_control', label: 'Control Maintained' },
                  { key: 'price_capitulation_observed', label: 'Price Capitulated', invert: true },
                ].map(({ key, label, invert }) => {
                  const val = closing.negotiation_analysis?.[key]
                  const ok = invert ? !val : val
                  return (
                    <div key={key} className={`flex items-center gap-2 p-2.5 rounded-apple-sm ${ok ? 'bg-green-50' : 'bg-red-50'}`}>
                      <span className={`text-base ${ok ? 'text-apple-green' : 'text-apple-red'}`}>{ok ? '✓' : '✗'}</span>
                      <span className={`text-xs font-medium ${ok ? 'text-apple-green' : 'text-apple-red'}`}>{label}</span>
                    </div>
                  )
                })}
              </div>
              <div className="space-y-2.5">
                <div className="p-3 bg-apple-surface rounded-apple-sm">
                  <p className="text-xs text-apple-secondary">Outcome</p>
                  <p className="text-sm font-medium text-apple-primary mt-1">{closing.deal_outcome?.outcome || '—'}</p>
                </div>
                <div className="p-3 bg-apple-surface rounded-apple-sm">
                  <p className="text-xs text-apple-secondary">Outcome Confidence</p>
                  <p className="text-sm font-medium text-apple-primary mt-1">{closing.deal_outcome?.outcome_confidence || '—'}</p>
                </div>
                <div className="p-3 bg-apple-surface rounded-apple-sm">
                  <p className="text-xs text-apple-secondary">CRM Recommendation</p>
                  <p className="text-sm font-medium text-apple-primary mt-1">{closing.deal_outcome?.crm_status_recommendation || '—'}</p>
                </div>
                {closing.deal_outcome?.contract_signed_on_call && (
                  <div className="p-3 bg-green-50 rounded-apple-sm border border-apple-green/20">
                    <p className="text-sm font-bold text-apple-green">✓ Contract Signed on Call</p>
                  </div>
                )}
              </div>
            </div>
            {closing.negotiation_analysis?.negotiation_quality && (
              <div className="mt-3 p-3 bg-blue-50 rounded-apple-sm">
                <p className="text-xs text-apple-secondary mb-1">Negotiation Quality Assessment</p>
                <p className="text-sm text-apple-primary">{closing.negotiation_analysis.negotiation_quality}</p>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  // ── Main Render ──────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          {activeView === 'call-detail' && (
            <button
              onClick={() => { setActiveView('dashboard'); setSelectedCall(null); setActiveTab('calls') }}
              className="btn-secondary text-sm"
            >
              ← Back
            </button>
          )}
          <div>
            <h1 className="text-3xl font-bold text-apple-primary">
              {activeView === 'call-detail' ? 'Call Detail' : 'Reports & Coaching'}
            </h1>
            <p className="text-apple-secondary mt-0.5 text-sm">
              {activeView === 'call-detail'
                ? `${selectedCall?.type === 'qualification' ? 'Qualification' : 'Closing'} call · ${selectedEval?.caller_name || ''}`
                : 'Performance insights and improvement recommendations'}
            </p>
          </div>
        </div>
        {activeView === 'dashboard' && (
          <select
            value={dateRange}
            onChange={e => setDateRange(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-apple-sm text-sm bg-white focus:outline-none focus:border-apple-blue"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="all">All time</option>
          </select>
        )}
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : activeView === 'call-detail' ? (
        <CallDetailView />
      ) : (
        <>
          {/* Tab Navigation */}
          <div className="flex gap-2 flex-wrap">
            {([
              { id: 'overview', label: '📊 Overview' },
              { id: 'coaching', label: '🎯 AI Coaching' },
              { id: 'pipeline', label: '📈 Deal Pipeline' },
              { id: 'calls', label: '📞 All Calls' },
            ] as const).map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={activeTab === id ? 'report-tab-active' : 'report-tab-inactive'}
              >
                {label}
              </button>
            ))}
          </div>

          {/* ═══════════════════════════════════════════════════════════
              OVERVIEW TAB
          ═══════════════════════════════════════════════════════════ */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 6 KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: 'Total Calls', value: animTotal, isInt: true, sub: `${qualEvals.length} qual · ${closingEvals.length} closing`, gradient: 'kpi-gradient-blue', icon: '📞' },
                  { label: 'Avg Qual Score', value: animQual, isInt: false, sub: 'Script adherence /10', gradient: 'kpi-gradient-indigo', icon: '📋' },
                  { label: 'Avg Closing Score', value: animClosing, isInt: false, sub: 'Execution /10', gradient: 'kpi-gradient-green', icon: '🎯' },
                  { label: 'Contracts Signed', value: animContracts, isInt: true, sub: `${kpi.conversionRate.toFixed(1)}% conversion rate`, gradient: 'kpi-gradient-amber', icon: '✍️' },
                  { label: 'Avg CRM Score', value: animCrm, isInt: true, sub: 'Checklist completion /10', gradient: 'kpi-gradient-purple', icon: '🗂️' },
                  { label: 'High Prob Deals', value: animHighProb, isInt: true, sub: 'Across all call types', gradient: 'kpi-gradient-red', icon: '🔥' },
                ].map(({ label, value, isInt, sub, gradient, icon }) => (
                  <div key={label} className={`kpi-card ${gradient}`}>
                    <div className="flex justify-between items-start mb-3">
                      <p className="text-sm font-medium text-apple-secondary leading-tight">{label}</p>
                      <span className="text-2xl leading-none">{icon}</span>
                    </div>
                    <p className="text-3xl font-bold text-apple-primary tabular-nums">
                      {isInt ? Math.round(value) : value.toFixed(1)}
                    </p>
                    <p className="text-xs text-apple-secondary mt-1">{sub}</p>
                  </div>
                ))}
              </div>

              {/* Score Trend Area Chart */}
              {scoreTrendData.length > 1 && (
                <div className="chart-card">
                  <h2 className="section-heading">Score Trend Over Time</h2>
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={scoreTrendData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="gradQual" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0071E3" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#0071E3" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="gradClose" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#34C759" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#34C759" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F7" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6E6E73' }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: '#6E6E73' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                      <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                      <Area type="monotone" dataKey="qualScore" name="Qual Score" stroke="#0071E3" strokeWidth={2.5} fill="url(#gradQual)" connectNulls dot={{ r: 4, fill: '#0071E3', strokeWidth: 0 }} />
                      <Area type="monotone" dataKey="closingScore" name="Closing Score" stroke="#34C759" strokeWidth={2.5} fill="url(#gradClose)" connectNulls dot={{ r: 4, fill: '#34C759', strokeWidth: 0 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Stage Radar Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {qualStageRadarData.some(d => d.avgScore > 0) && (
                  <div className="chart-card">
                    <h2 className="section-heading">Qualification Stage Performance</h2>
                    <ResponsiveContainer width="100%" height={290}>
                      <RadarChart data={qualStageRadarData}>
                        <PolarGrid stroke="#E5E5EA" />
                        <PolarAngleAxis dataKey="stage" tick={{ fontSize: 11, fill: '#6E6E73' }} />
                        <PolarRadiusAxis angle={30} domain={[0, 10]} tick={{ fontSize: 9, fill: '#6E6E73' }} tickCount={4} />
                        <Radar name="Avg Score" dataKey="avgScore" stroke="#0071E3" fill="#0071E3" fillOpacity={0.15} strokeWidth={2} />
                        <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`${v}/10`, 'Avg Score']} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                {closingStageRadarData.some(d => d.avgScore > 0) && (
                  <div className="chart-card">
                    <h2 className="section-heading">Closing Stage Performance</h2>
                    <ResponsiveContainer width="100%" height={290}>
                      <RadarChart data={closingStageRadarData}>
                        <PolarGrid stroke="#E5E5EA" />
                        <PolarAngleAxis dataKey="stage" tick={{ fontSize: 11, fill: '#6E6E73' }} />
                        <PolarRadiusAxis angle={30} domain={[0, 10]} tick={{ fontSize: 9, fill: '#6E6E73' }} tickCount={4} />
                        <Radar name="Avg Score" dataKey="avgScore" stroke="#34C759" fill="#34C759" fillOpacity={0.15} strokeWidth={2} />
                        <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`${v}/10`, 'Avg Score']} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Caller Performance — ComposedChart + table */}
              {leaderboardData.length > 0 && (
                <div className="chart-card">
                  <h2 className="section-heading">Caller Performance Overview</h2>
                  <ResponsiveContainer width="100%" height={260}>
                    <ComposedChart data={leaderboardData} margin={{ top: 5, right: 20, left: -10, bottom: 35 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F7" vertical={false} />
                      <XAxis dataKey="name" angle={-25} textAnchor="end" height={60} tick={{ fontSize: 11, fill: '#6E6E73' }} axisLine={false} tickLine={false} />
                      <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#6E6E73' }} axisLine={false} tickLine={false} />
                      <YAxis yAxisId="right" orientation="right" domain={[0, 10]} tick={{ fontSize: 11, fill: '#6E6E73' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                      <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                      <Bar yAxisId="left" dataKey="totalCalls" name="Total Calls" fill="#E5E5EA" radius={[4, 4, 0, 0]} />
                      <Line yAxisId="right" type="monotone" dataKey="avgQualScore" name="Qual Score" stroke="#0071E3" strokeWidth={2.5} dot={{ r: 5, fill: '#0071E3', strokeWidth: 0 }} connectNulls />
                      <Line yAxisId="right" type="monotone" dataKey="avgClosingScore" name="Closing Score" stroke="#34C759" strokeWidth={2.5} dot={{ r: 5, fill: '#34C759', strokeWidth: 0 }} connectNulls />
                    </ComposedChart>
                  </ResponsiveContainer>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-100">
                          {['Caller', 'Total Calls', 'Qual Score', 'Close Score', 'Contracts'].map(h => (
                            <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-apple-secondary">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {leaderboardData.map((c, i) => (
                          <tr key={c.name} className={i === 0 ? 'bg-amber-50/60' : 'hover:bg-apple-surface transition-colors'}>
                            <td className="px-3 py-2 font-medium text-apple-primary">{i === 0 ? '🏆 ' : ''}{c.name}</td>
                            <td className="px-3 py-2 text-apple-secondary">{c.totalCalls}</td>
                            <td className="px-3 py-2">{c.avgQualScore !== null ? <Badge variant="score" value={c.avgQualScore} /> : <span className="text-apple-secondary">—</span>}</td>
                            <td className="px-3 py-2">{c.avgClosingScore !== null ? <Badge variant="score" value={c.avgClosingScore} /> : <span className="text-apple-secondary">—</span>}</td>
                            <td className="px-3 py-2 font-semibold text-apple-primary">{c.contractsSigned}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Risk Factors Heatmap — Softer Colors */}
              {topRisks.length > 0 && (
                <div className="chart-card">
                  <h2 className="section-heading">Most Common Risk Factors</h2>
                  <div className="space-y-3">
                    {topRisks.map((item, i) => {
                      const intensity = item.count / topRisks[0].count
                      const bgColor = intensity > 0.7 ? '#FF3B30' : intensity > 0.4 ? '#FF9500' : '#A2845E'
                      return (
                        <div key={i} className="group">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-sm text-apple-primary font-medium group-hover:text-apple-blue transition-colors">{item.risk}</span>
                            <span className="text-xs font-semibold px-2 py-1 rounded-full bg-gray-100 text-apple-secondary">{item.count} incident{item.count > 1 ? 's' : ''}</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                            <div
                              className="h-3 rounded-full transition-all duration-500 shadow-sm"
                              style={{
                                width: `${(item.count / topRisks[0].count) * 100}%`,
                                background: `linear-gradient(90deg, ${bgColor}dd 0%, ${bgColor} 100%)`,
                              }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              AI COACHING TAB
          ═══════════════════════════════════════════════════════════ */}
          {activeTab === 'coaching' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Strengths */}
                <div className="chart-card">
                  <h2 className="section-heading">Top Strengths</h2>
                  {coachingInsights.topStrengths.length > 0 ? (
                    <div className="space-y-2">
                      {coachingInsights.topStrengths.map(({ text, count }, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-green-50 rounded-apple-sm hover:bg-green-100/60 transition-colors">
                          <span className="text-sm text-apple-primary flex-1 mr-3">{text}</span>
                          <span className="badge-green text-xs shrink-0">{count}×</span>
                        </div>
                      ))}
                    </div>
                  ) : <p className="text-apple-secondary text-sm">No closing calls in this date range.</p>}
                </div>

                {/* Weaknesses */}
                <div className="chart-card">
                  <h2 className="section-heading">Top Weaknesses</h2>
                  {coachingInsights.topWeaknesses.length > 0 ? (
                    <div className="space-y-2">
                      {coachingInsights.topWeaknesses.map(({ text, count }, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-red-50 rounded-apple-sm hover:bg-red-100/60 transition-colors">
                          <span className="text-sm text-apple-primary flex-1 mr-3">{text}</span>
                          <span className="badge-red text-xs shrink-0">{count}×</span>
                        </div>
                      ))}
                    </div>
                  ) : <p className="text-apple-secondary text-sm">No closing calls in this date range.</p>}
                </div>
              </div>

              {/* Most Missed Script Elements */}
              {improvementSuggestions.length > 0 && (
                <div className="chart-card">
                  <h2 className="section-heading">Most Missed Script Elements</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {improvementSuggestions.map(({ text, count }, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 bg-amber-50 rounded-apple-sm" style={{ borderLeftWidth: '3px', borderLeftColor: '#FF9500', borderLeftStyle: 'solid' }}>
                        <span className="text-amber-600 font-bold text-sm shrink-0 w-5 text-center">{i + 1}</span>
                        <div className="flex-1">
                          <p className="text-sm text-apple-primary font-medium">{text}</p>
                          <p className="text-xs text-apple-secondary mt-0.5">Missed {count} time{count > 1 ? 's' : ''}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Coaching Feedback */}
              {coachingInsights.uniqueFeedback.length > 0 && (
                <div className="chart-card">
                  <h2 className="section-heading">Coaching Feedback Highlights</h2>
                  <div className="space-y-2">
                    {coachingInsights.uniqueFeedback.map((f, i) => (
                      <div key={i} className="flex gap-3 p-3 bg-blue-50 rounded-apple-sm hover:bg-blue-100/60 transition-colors">
                        <span className="text-apple-blue font-bold shrink-0 text-lg leading-none">→</span>
                        <p className="text-sm text-apple-primary">{f}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Negotiation Win Rates */}
              {negotiationMetrics.length > 0 && (
                <div className="chart-card">
                  <h2 className="section-heading">Negotiation Tactic Win Rates</h2>
                  <ResponsiveContainer width="100%" height={230}>
                    <BarChart data={negotiationMetrics} layout="vertical" margin={{ left: 10, right: 50, top: 5, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F5F5F7" />
                      <XAxis type="number" domain={[0, 100]} tickFormatter={v => `${v}%`} tick={{ fontSize: 11, fill: '#6E6E73' }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="metric" tick={{ fontSize: 11, fill: '#6E6E73' }} axisLine={false} tickLine={false} width={125} />
                      <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`${v}%`, 'Win Rate']} />
                      <Bar dataKey="rate" radius={[0, 4, 4, 0]} label={{ position: 'right', fontSize: 11, fill: '#6E6E73', formatter: (v: number) => `${v}%` }}>
                        {negotiationMetrics.map((entry, i) => (
                          <Cell key={i} fill={entry.rate >= 70 ? '#34C759' : entry.rate >= 40 ? '#FF9500' : '#FF3B30'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              DEAL PIPELINE TAB
          ═══════════════════════════════════════════════════════════ */}
          {activeTab === 'pipeline' && (
            <div className="space-y-6">
              {/* Deal Probability & Actions Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Deal Probability Donut — 3D Vibrant Colors */}
                {dealPipelineData.length > 0 && (
                  <div className="chart-card" style={{ perspective: '1000px' }}>
                    <h2 className="section-heading">Deal Probability Distribution</h2>
                    <div className="flex flex-col items-center" style={{ filter: 'drop-shadow(0 10px 25px rgba(0,0,0,0.1))' }}>
                      <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                          <Pie
                            data={dealPipelineData}
                            cx="50%" cy="50%"
                            innerRadius={70} outerRadius={110}
                            paddingAngle={5}
                            dataKey="value"
                            label={({ name, value }) => `${name}\n${value}`}
                            labelLine={false}
                          >
                            {dealPipelineData.map((entry, i) => (
                              <Cell
                                key={i}
                                fill={entry.color}
                                stroke={entry.darkColor}
                                strokeWidth={2}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={TOOLTIP_STYLE}
                            formatter={(v: number) => [`${v} deals`, '']}
                            labelFormatter={(label) => `Deals: ${label}`}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="flex flex-wrap gap-3 justify-center mt-4">
                        {dealPipelineData.map((item) => (
                          <div key={item.name} className="flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-white border border-gray-200 hover:shadow-md transition-shadow">
                            <div className="w-3 h-3 rounded-full shadow-sm" style={{ background: `linear-gradient(135deg, ${item.color}, ${item.darkColor})` }} />
                            <span className="text-sm font-semibold text-apple-primary">{item.name}</span>
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gradient-to-r text-white" style={{ backgroundImage: `linear-gradient(135deg, ${item.color}, ${item.darkColor})` }}>{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Actions Distribution — 3D Colorful */}
                {actionChartData.length > 0 && (
                  <div className="chart-card" style={{ perspective: '1000px' }}>
                    <h2 className="section-heading">Recommended Next Actions</h2>
                    <div style={{ filter: 'drop-shadow(0 10px 25px rgba(0,0,0,0.1))' }}>
                      <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                          <Pie
                            data={actionChartData}
                            cx="50%" cy="50%"
                            innerRadius={65} outerRadius={105}
                            paddingAngle={5}
                            dataKey="value"
                            label={({ name, value }) => `${name}\n${value}`}
                            labelLine={false}
                          >
                            {actionChartData.map((_, i) => {
                              const color = CHART_COLORS[i % CHART_COLORS.length]
                              const darkColor = CHART_COLORS[(i + 1) % CHART_COLORS.length]
                              return <Cell key={i} fill={color} stroke={darkColor} strokeWidth={2} />
                            })}
                          </Pie>
                          <Tooltip contentStyle={TOOLTIP_STYLE} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-4 space-y-2">
                      {actionChartData.map((item, i) => {
                        const bgColor = CHART_COLORS[i % CHART_COLORS.length]
                        return (
                          <div key={i} className="flex items-center justify-between p-3 rounded-apple-sm bg-gradient-to-r hover:shadow-lg transition-all" style={{ backgroundImage: `linear-gradient(90deg, ${bgColor}15, transparent)` }}>
                            <div className="flex items-center gap-3">
                              <div className="w-4 h-4 rounded-full shadow-md" style={{ background: `linear-gradient(135deg, ${bgColor}, ${CHART_COLORS[(i+1) % CHART_COLORS.length]})` }} />
                              <span className="text-sm font-semibold text-apple-primary">{item.name}</span>
                            </div>
                            <span className="font-bold text-sm px-3 py-1.5 rounded-full text-white" style={{ background: `linear-gradient(135deg, ${bgColor}, ${CHART_COLORS[(i+1) % CHART_COLORS.length]})`, boxShadow: `0 4px 12px ${bgColor}40` }}>{item.value}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Pipeline Summary Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'High Probability', value: dealPipelineData.find(d => d.name === 'High')?.value || 0, gradient: 'kpi-gradient-green' },
                  { label: 'Medium Probability', value: dealPipelineData.find(d => d.name === 'Medium')?.value || 0, gradient: 'kpi-gradient-amber' },
                  { label: 'Low Probability', value: dealPipelineData.find(d => d.name === 'Low')?.value || 0, gradient: 'kpi-gradient-red' },
                  { label: 'Total Pipeline', value: dealPipelineData.reduce((sum, d) => sum + d.value, 0), gradient: 'kpi-gradient-blue' },
                ].map(({ label, value, gradient }) => (
                  <div key={label} className={`kpi-card ${gradient} text-center`}>
                    <p className="text-xs text-apple-secondary mb-1">{label}</p>
                    <p className="text-2xl font-bold text-apple-primary">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              ALL CALLS TAB
          ═══════════════════════════════════════════════════════════ */}
          {activeTab === 'calls' && (
            <div className="space-y-4">
              {/* Filters */}
              <div className="chart-card">
                <div className="flex flex-wrap gap-3 items-center">
                  <input
                    type="text"
                    placeholder="Search by caller name or phone number..."
                    value={callSearch}
                    onChange={e => setCallSearch(e.target.value)}
                    className="flex-1 min-w-48 px-4 py-2 border border-gray-200 rounded-apple-sm text-sm bg-white focus:outline-none focus:border-apple-blue"
                  />
                  <div className="flex gap-1.5">
                    {(['all', 'qualification', 'closing'] as const).map(f => (
                      <button
                        key={f}
                        onClick={() => setCallTypeFilter(f)}
                        className={callTypeFilter === f ? 'report-tab-active' : 'report-tab-inactive'}
                      >
                        {f === 'all' ? 'All' : f === 'qualification' ? '📋 Qualification' : '🎯 Closing'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Call List */}
              <div className="chart-card overflow-x-auto">
                <p className="text-xs text-apple-secondary mb-3">
                  {filteredCallList.length} call{filteredCallList.length !== 1 ? 's' : ''} — click any row to view details
                </p>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      {['Date', 'Caller', 'Contact', 'Type', 'Score', 'Status', 'Action / Outcome'].map(h => (
                        <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-apple-secondary">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredCallList.map(call => (
                      <tr
                        key={`${call.type}-${call.id}`}
                        className="call-row"
                        onClick={() => { setSelectedCall({ type: call.type, id: call.id }); setActiveView('call-detail') }}
                      >
                        <td className="px-3 py-3 text-apple-secondary text-xs whitespace-nowrap">{formatDate(call.date)}</td>
                        <td className="px-3 py-3 font-medium text-apple-primary">{call.caller}</td>
                        <td className="px-3 py-3 text-apple-secondary text-xs">{call.contact}</td>
                        <td className="px-3 py-3">
                          <span className={`badge text-xs ${call.type === 'qualification' ? 'bg-blue-50 text-apple-blue' : 'bg-purple-50 text-purple-600'}`}>
                            {call.callType}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span className={`font-bold text-sm ${scoreTextColor(call.score)}`}>{call.score}/10</span>
                        </td>
                        <td className="px-3 py-3">
                          <span className={`badge text-xs ${statusBgColor(call.status)} text-apple-secondary`}>{call.status}</span>
                        </td>
                        <td className="px-3 py-3 text-xs text-apple-secondary max-w-40 truncate" title={call.extra}>{call.extra || '—'}</td>
                      </tr>
                    ))}
                    {filteredCallList.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-3 py-10 text-center text-apple-secondary">
                          No calls match your filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
