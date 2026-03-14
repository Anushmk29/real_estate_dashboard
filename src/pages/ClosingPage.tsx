import { useState, useEffect } from 'react'
import { supabase } from '../config/supabase'
import { ClosingEvaluation } from '../types'
import { parseJSON, formatDate } from '../lib/utils'
import StatCard from '../components/StatCard'
import Badge from '../components/Badge'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import ClosingDetail from '../components/ClosingDetail'

export default function ClosingPage() {
  const [evaluations, setEvaluations] = useState<ClosingEvaluation[]>([])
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
        .from('closing_call_evaluations')
        .select('*')
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError

      const parsed = (data || []).map(item => ({
        ...item,
        stage_evaluation: parseJSON(item.stage_evaluation, {}),
        offer_structure_analysis: parseJSON(item.offer_structure_analysis, {}),
        negotiation_analysis: parseJSON(item.negotiation_analysis, {}),
        deal_outcome: parseJSON(item.deal_outcome, {}),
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
      return <ClosingDetail evaluation={selected} onBack={() => setSelectedId(null)} />
    }
  }

  const avgClosingScore = evaluations.length > 0
    ? (evaluations.reduce((sum, e) => sum + (e.summary?.closing_execution_score || 0), 0) / evaluations.length).toFixed(1)
    : 0

  const contractsSigned = evaluations.filter(e => e.deal_outcome?.contract_signed_on_call).length

  const avgDealProbability = evaluations.length > 0
    ? evaluations.filter(e => e.summary?.deal_probability === 'high').length
    : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-apple-primary">Closing Calls</h1>
        <p className="text-apple-secondary mt-1">AI-evaluated closing performance</p>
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
          <StatCard label="Avg Closing Score" value={avgClosingScore} subtext="out of 10" icon="🎯" />
          <StatCard label="Contracts Signed" value={contractsSigned} icon="✍️" />
          <StatCard label="High Deal Probability" value={avgDealProbability} icon="💰" />
        </div>
      )}

      {/* Table */}
      {loading ? (
        <LoadingSkeleton />
      ) : evaluations.length === 0 ? (
        <EmptyState
          icon="📞"
          title="No Closing Evaluations Yet"
          description="Closing calls will appear here once they're evaluated by the AI system."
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
                  <th className="px-6 py-3 text-left text-xs font-semibold text-apple-secondary uppercase tracking-wide">Closing Score</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-apple-secondary uppercase tracking-wide">Outcome</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-apple-secondary uppercase tracking-wide">CRM Rec</th>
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
                      <Badge variant="score" value={evaluation.summary?.closing_execution_score || 0} />
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="simple" value={evaluation.deal_outcome?.outcome || 'N/A'} />
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="simple" value={evaluation.deal_outcome?.crm_status_recommendation || 'N/A'} />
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
