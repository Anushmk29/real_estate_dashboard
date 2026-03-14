import { useState } from 'react'
import { ClosingEvaluation } from '../types'
import { formatDate } from '../lib/utils'
import Badge from './Badge'
import ScoreBar from './ScoreBar'

interface ClosingDetailProps {
  evaluation: ClosingEvaluation
  onBack: () => void
}

export default function ClosingDetail({ evaluation, onBack }: ClosingDetailProps) {
  const [expandedStage, setExpandedStage] = useState<string | null>(null)

  const stageOrder = [
    { key: 'reopen_rapport', label: 'Reopen Rapport' },
    { key: 'motivation_recap', label: 'Motivation Recap' },
    { key: 'market_context_framing', label: 'Market Context Framing' },
    { key: 'shift_blame_negative_loop', label: 'Shift Blame / Negative Loop' },
    { key: 'offer_presentation', label: 'Offer Presentation' },
    { key: 'magic_alignment_question', label: 'Magic Alignment Question' },
    { key: 'closers_pivot', label: "Closer's Pivot" },
    { key: 'contract_close_live_drafting', label: 'Contract Close / Live Drafting' },
    { key: 'the_loop', label: 'The Loop' },
    { key: 'handling_no', label: 'Handling No' },
    { key: 'lock_in_after_yes', label: 'Lock In After Yes' },
    { key: 'objection_handling', label: 'Objection Handling' },
  ]

  const stageEval = evaluation.stage_evaluation || {}
  const negotiation = evaluation.negotiation_analysis || {}
  const outcome = evaluation.deal_outcome || {}
  const summary = evaluation.summary || {}
  const offerStructure = evaluation.offer_structure_analysis || {}

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <button onClick={onBack} className="text-apple-blue hover:underline text-sm font-medium mb-3">
            ← Back
          </button>
          <h1 className="text-3xl font-bold text-apple-primary">{evaluation.caller_name}</h1>
          <p className="text-apple-secondary mt-1">{evaluation.number} • {formatDate(evaluation.created_at)}</p>
        </div>
        <Badge variant="status" value={evaluation.completion_status} />
      </div>

      {evaluation.evaluability_note && (
        <div className="card bg-amber-50 border-l-4 border-apple-amber">
          <p className="text-sm text-apple-amber">{evaluation.evaluability_note}</p>
        </div>
      )}

      {/* Closing Execution Score */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-apple-primary">Closing Execution</h2>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-3xl font-bold text-apple-primary">{summary.closing_execution_score || 0}</p>
              <p className="text-xs text-apple-secondary">/10</p>
            </div>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-apple-secondary">Confidence</span>
            <span className="text-apple-primary font-medium">{summary.closing_execution_confidence || 'N/A'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-apple-secondary">Deal Probability</span>
            <Badge variant="deal-probability" value={summary.deal_probability || 'N/A'} />
          </div>
        </div>
      </div>

      {/* Stage Scores */}
      <div className="card">
        <h2 className="text-lg font-semibold text-apple-primary mb-4">Stage Scores</h2>
        <div className="space-y-3">
          {stageOrder.map(stage => {
            const score = stageEval[stage.key]?.score || 0
            return <ScoreBar key={stage.key} label={stage.label} score={score} />
          })}
        </div>
      </div>

      {/* Stage Details — Collapsible */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-apple-primary mb-3">Stage Scorecard</h2>
        {stageOrder.map(stage => {
          const stageData = stageEval[stage.key] || {}
          const isExpanded = expandedStage === stage.key
          const score = stageData.score || 0

          return (
            <div key={stage.key} className="border border-gray-100 rounded-apple-sm overflow-hidden hover:border-gray-200 transition-colors">
              {/* Stage Header */}
              <button
                onClick={() => setExpandedStage(isExpanded ? null : stage.key)}
                className="w-full flex items-center justify-between p-3.5 bg-apple-surface hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 text-left">
                  <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full font-bold text-sm ${
                    score >= 8 ? 'bg-green-100 text-apple-green' : score >= 5 ? 'bg-amber-100 text-apple-amber' : 'bg-red-100 text-apple-red'
                  }`}>
                    {score}
                  </div>
                  <span className="font-semibold text-apple-primary text-sm">{stage.label}</span>
                </div>
                <span className={`text-lg text-apple-secondary transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </button>

              {/* Stage Details — Expandable */}
              {isExpanded && (
                <div className="p-4 bg-white border-t border-gray-100">
                  {stageData.observations ? (
                    <p className="text-sm text-apple-primary leading-relaxed">{stageData.observations}</p>
                  ) : (
                    <p className="text-sm text-apple-secondary italic">No observations recorded.</p>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Offer Structure Analysis */}
      <div className="card">
        <h2 className="text-lg font-semibold text-apple-primary mb-4">Offer Structure</h2>
        <div className="space-y-3">
          {offerStructure.min_cash_presented !== undefined && (
            <div>
              <p className="text-xs font-medium text-apple-secondary uppercase mb-1">Cash Range</p>
              <p className="text-sm text-apple-primary">${offerStructure.min_cash_presented?.toLocaleString()} - ${offerStructure.max_cash_presented?.toLocaleString()}</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            {offerStructure.owner_finance_presented !== undefined && (
              <div className="p-2 bg-apple-surface rounded-apple-sm">
                <p className="text-xs text-apple-secondary">Owner Finance</p>
                <p className="text-sm font-medium text-apple-primary">{offerStructure.owner_finance_presented ? 'Yes' : 'No'}</p>
              </div>
            )}
            {offerStructure.double_close_or_jv_presented !== undefined && (
              <div className="p-2 bg-apple-surface rounded-apple-sm">
                <p className="text-xs text-apple-secondary">Double Close/JV</p>
                <p className="text-sm font-medium text-apple-primary">{offerStructure.double_close_or_jv_presented ? 'Yes' : 'No'}</p>
              </div>
            )}
          </div>
          {offerStructure.sequence_notes && (
            <div>
              <p className="text-xs font-medium text-apple-secondary uppercase mb-1">Sequence Notes</p>
              <p className="text-sm text-apple-primary">{offerStructure.sequence_notes}</p>
            </div>
          )}
        </div>
      </div>

      {/* Negotiation Analysis */}
      <div className="card">
        <h2 className="text-lg font-semibold text-apple-primary mb-4">Negotiation Analysis</h2>
        <div className="space-y-2">
          {[
            { key: 'seller_floor_identified', label: 'Seller Floor Identified' },
            { key: 'blame_shifted_to_market', label: 'Blame Shifted to Market' },
            { key: 'silence_leverage_used', label: 'Silence Leverage Used' },
            { key: 'caller_maintained_control', label: 'Caller Maintained Control' },
            { key: 'price_capitulation_observed', label: 'Price Capitulation Observed' },
          ].map(item => {
            const value = negotiation[item.key]
            const isDone = value === true

            return (
              <div key={item.key} className="flex items-center justify-between p-3 bg-apple-surface rounded-apple-sm">
                <span className="text-sm text-apple-primary">{item.label}</span>
                <span className={`text-sm font-bold ${isDone ? 'text-apple-green' : 'text-apple-red'}`}>
                  {isDone ? '✓' : '✗'}
                </span>
              </div>
            )
          })}
          {negotiation.negotiation_quality && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-apple-secondary">Quality</span>
                <Badge variant="simple" value={negotiation.negotiation_quality} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Deal Outcome */}
      <div className={`card border-l-4 ${outcome.outcome === 'CONTRACTED' ? 'border-apple-green bg-green-50' : 'border-apple-secondary'}`}>
        <h2 className="text-lg font-semibold text-apple-primary mb-4">Deal Outcome</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-apple-secondary">Outcome</span>
            <Badge variant="simple" value={outcome.outcome || 'N/A'} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-apple-secondary">Contract Signed on Call</span>
            <span className={`text-sm font-bold ${outcome.contract_signed_on_call ? 'text-apple-green' : 'text-apple-red'}`}>
              {outcome.contract_signed_on_call ? '✓ Yes' : '✗ No'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-apple-secondary">CRM Recommendation</span>
            <Badge variant="simple" value={outcome.crm_status_recommendation || 'N/A'} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-apple-secondary">Outcome Confidence</span>
            <span className="text-sm font-medium text-apple-primary">{outcome.outcome_confidence || 'N/A'}</span>
          </div>
        </div>
      </div>

      {/* Coaching Feedback */}
      {summary.strengths && summary.strengths.length > 0 && (
        <div className="card bg-green-50 border-l-4 border-apple-green">
          <h3 className="text-sm font-semibold text-apple-green mb-2">💪 Strengths</h3>
          <ul className="space-y-1">
            {summary.strengths.map((strength, i) => (
              <li key={i} className="text-sm text-apple-primary">• {strength}</li>
            ))}
          </ul>
        </div>
      )}

      {summary.weaknesses && summary.weaknesses.length > 0 && (
        <div className="card bg-red-50 border-l-4 border-apple-red">
          <h3 className="text-sm font-semibold text-apple-red mb-2">⚠️ Areas for Improvement</h3>
          <ul className="space-y-1">
            {summary.weaknesses.map((weakness, i) => (
              <li key={i} className="text-sm text-apple-primary">• {weakness}</li>
            ))}
          </ul>
        </div>
      )}

      {summary.coaching_feedback && summary.coaching_feedback.length > 0 && (
        <div className="card">
          <h3 className="text-sm font-semibold text-apple-primary mb-3">💡 Coaching Feedback</h3>
          <ul className="space-y-2">
            {summary.coaching_feedback.map((feedback, i) => (
              <li key={i} className="text-sm text-apple-primary">💡 {feedback}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
