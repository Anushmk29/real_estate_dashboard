import { useState, useEffect } from 'react'
import { supabase } from '../config/supabase'
import { QualificationEvaluation } from '../types'
import { parseJSON, formatDate } from '../lib/utils'
import StatCard from '../components/StatCard'
import Badge from '../components/Badge'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import QualificationDetail from '../components/QualificationDetail'

export default function QualificationPage() {
  const [evaluations, setEvaluations] = useState<QualificationEvaluation[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchEvaluations()
  }, [])

  async function fetchEvaluations() {
    try {
      setLoading(true)
      setError(null)
      const { data, error: fetchError } = await supabase
        .from('qualification_evaluations')
        .select('*')
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError

      const parsed = (data || []).map(item => ({
        ...item,
        stage_evaluation: parseJSON(item.stage_evaluation, {}),
        seller_intelligence: parseJSON(item.seller_intelligence, {}),
        deal_analysis: parseJSON(item.deal_analysis, {}),
        crm_checklist: parseJSON(item.crm_checklist, {}),
        summary: parseJSON(item.summary, {}),
      }))

      setEvaluations(parsed)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch evaluations')
    } finally {
      setLoading(false)
    }
  }

  if (selectedId) {
    const selected = evaluations.find(e => e.id === selectedId)
    if (selected) {
      return <QualificationDetail evaluation={selected} onBack={() => setSelectedId(null)} />
    }
  }

  const avgScriptAdherence = evaluations.length > 0
    ? (evaluations.reduce((sum, e) => sum + Math.min(e.summary?.script_adherence_score || 0, 10), 0) / evaluations.length).toFixed(1)
    : 0

  const avgCrmCompletion = evaluations.length > 0
    ? (evaluations.reduce((sum, e) => {
        const crm = e.crm_checklist || {}
        const checklistItems = [
          'rapport_built', 'motive_understood', 'callback_scheduled',
          'deal_killers_noted', 'property_facts_collected', 'price_expectation_captured'
        ]
        const completedCount = checklistItems.filter(key => {
          const val = crm[key]
          return val === true || val === 'true' || val === 'Yes'
        }).length
        return sum + (completedCount / 6) * 10
      }, 0) / evaluations.length).toFixed(1)
    : 0

  const needingAttention = evaluations.filter(e => (e.summary?.script_adherence_score || 0) < 60).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-apple-primary">Qualification Calls</h1>
        <p className="text-apple-secondary mt-1">AI-evaluated caller performance</p>
      </div>

      {error && (
        <div className="card bg-red-50 border-l-4 border-apple-red">
          <p className="text-apple-red font-medium">{error}</p>
        </div>
      )}

      {/* Stats Bar */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Calls" value={evaluations.length} icon="📞" />
          <StatCard label="Avg Script Score" value={avgScriptAdherence} subtext="out of 10" icon="📊" />
          <StatCard label="Avg CRM Score" value={avgCrmCompletion} subtext="%" icon="✓" />
          <StatCard label="Needing Attention" value={needingAttention} icon="⚠️" />
        </div>
      )}

      {/* Table */}
      {loading ? (
        <LoadingSkeleton />
      ) : evaluations.length === 0 ? (
        <EmptyState
          icon="📋"
          title="No Evaluations Yet"
          description="Qualification calls will appear here once they're evaluated by the AI system."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-apple-secondary uppercase tracking-wide">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-apple-secondary uppercase tracking-wide">Caller</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-apple-secondary uppercase tracking-wide">Phone</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-apple-secondary uppercase tracking-wide">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-apple-secondary uppercase tracking-wide">Script Score</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-apple-secondary uppercase tracking-wide">CRM Score</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-apple-secondary uppercase tracking-wide">Next Action</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-apple-secondary uppercase tracking-wide">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {evaluations.map((evaluation) => (
                  <tr key={evaluation.id} className="hover:bg-apple-surface transition-colors cursor-pointer" onClick={() => setSelectedId(evaluation.id)}>
                    <td className="px-6 py-4 text-sm text-apple-primary">{formatDate(evaluation.created_at)}</td>
                    <td className="px-6 py-4 text-sm font-medium text-apple-primary">{evaluation.caller_name}</td>
                    <td className="px-6 py-4 text-sm text-apple-secondary">{evaluation.number}</td>
                    <td className="px-6 py-4">
                      <Badge variant="status" value={evaluation.completion_status} />
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="score" value={evaluation.summary?.script_adherence_score || 0} />
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="score" value={evaluation.crm_checklist?.crm_completion_score || 0} />
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="action" value={evaluation.summary?.recommended_next_action || 'N/A'} />
                    </td>
                    <td className="px-6 py-4">
                      <button className="btn btn-secondary text-sm">View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
