import { useState } from 'react'
import { QualificationEvaluation } from '../types'
import { formatDate } from '../lib/utils'
import Badge from './Badge'
import ScoreBar from './ScoreBar'

interface QualificationDetailProps {
  evaluation: QualificationEvaluation
  onBack: () => void
}

export default function QualificationDetail({ evaluation, onBack }: QualificationDetailProps) {
  const [expandedStage, setExpandedStage] = useState<string | null>(null)

  const stageOrder = [
    { key: 'opening_authority_frame', label: 'Opening & Authority Frame' },
    { key: 'motivation_discovery', label: 'Motivation Discovery' },
    { key: 'property_fact_verification', label: 'Property Fact Verification' },
    { key: 'deal_killer_identification', label: 'Deal Killer Identification' },
    { key: 'price_expectation_capture', label: 'Price Expectation Capture' },
    { key: 'qualification_decision_next_step', label: 'Qualification Decision & Next Step' },
    { key: 'objection_handling', label: 'Objection Handling' },
  ]

  const stageEval = evaluation.stage_evaluation || {}
  const crm = evaluation.crm_checklist || {}
  const seller = evaluation.seller_intelligence || {}
  const deal = evaluation.deal_analysis || {}
  const summary = evaluation.summary || {}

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

      {/* Score Overview */}
      <div className="card">
        <h2 className="text-lg font-semibold text-apple-primary mb-4">Stage Scores</h2>
        <div className="space-y-3">
          {stageOrder.map(stage => {
            const score = stageEval[stage.key]?.score || 0
            return <ScoreBar key={stage.key} label={stage.label} score={score} />
          })}
        </div>
      </div>

      {/* Stage Breakdown — Collapsible */}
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
                <div className="p-4 bg-white border-t border-gray-100 space-y-3">
                  <div>
                    <p className="text-xs text-apple-secondary mb-1.5 font-medium">Observations:</p>
                    <p className="text-sm text-apple-primary leading-relaxed">{stageData.observations || '—'}</p>
                  </div>

                  {stageData.missing_elements && stageData.missing_elements.length > 0 && (
                    <div>
                      <p className="text-xs text-apple-secondary mb-1.5 font-medium">Missing Elements:</p>
                      <div className="flex flex-wrap gap-2">
                        {stageData.missing_elements.map((element, i) => (
                          <span key={i} className="text-xs px-2.5 py-1.5 bg-red-50 text-apple-red rounded-apple-sm font-medium border border-red-100">
                            ⚠ {element}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {(!stageData.missing_elements || stageData.missing_elements.length === 0) && (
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

      {/* Seller Intelligence */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="text-lg font-semibold text-apple-primary mb-4">Seller Intelligence</h2>
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium text-apple-secondary uppercase">Motivation Score</p>
              <p className="text-2xl font-bold text-apple-primary mt-1">{seller.motivation_score || 0}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-apple-secondary uppercase">Urgency Level</p>
              <p className="text-sm text-apple-primary mt-1">{seller.urgency_level || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-apple-secondary uppercase">Financial Pressure</p>
              <p className="text-sm text-apple-primary mt-1">{seller.financial_pressure || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-apple-secondary uppercase">Price Expectation</p>
              <p className="text-sm text-apple-primary mt-1">{seller.price_expectation || 'N/A'}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-apple-primary mb-4">Motivations</h2>
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium text-apple-secondary uppercase mb-1">Stated Reason</p>
              <p className="text-sm text-apple-primary">{seller.stated_reason || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-apple-secondary uppercase mb-1">Implied Reason</p>
              <p className="text-sm text-apple-primary">{seller.implied_reason || 'N/A'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* CRM Checklist */}
      <div className="card">
        <h2 className="text-lg font-semibold text-apple-primary mb-4">Script Compliance Checklist</h2>

        {/* Overall Score */}
        <div className="mb-5 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-apple-sm border border-blue-100 space-y-3">
          {(() => {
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
                    <p className="text-3xl font-bold text-apple-primary">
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
            const val = crm[key]
            const ok = val === true || val === 'true' || val === 'Yes'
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

      {/* Deal Analysis */}
      <div className="card">
        <h2 className="text-lg font-semibold text-apple-primary mb-4">Deal Analysis</h2>
        <div className="space-y-4">
          <div>
            <p className="text-xs font-medium text-apple-secondary uppercase mb-2">Deal Probability</p>
            <Badge variant="deal-probability" value={deal.deal_probability || 'N/A'} />
          </div>

          {deal.risk_factors && deal.risk_factors.length > 0 && (
            <div>
              <p className="text-xs font-medium text-apple-secondary uppercase mb-2">Risk Factors</p>
              <ul className="space-y-1">
                {deal.risk_factors.map((factor, i) => (
                  <li key={i} className="text-sm text-apple-primary">• {factor}</li>
                ))}
              </ul>
            </div>
          )}

          {deal.recommended_closing_frame && (
            <div className="bg-blue-50 border-l-4 border-apple-blue p-3 rounded-apple-sm">
              <p className="text-xs font-medium text-apple-blue uppercase mb-2">Recommended Closing Frame</p>
              <p className="text-sm text-apple-primary italic">{deal.recommended_closing_frame}</p>
            </div>
          )}

          {deal.deal_killers_confirmed && deal.deal_killers_confirmed.length > 0 && (
            <div>
              <p className="text-xs font-medium text-apple-red uppercase mb-2">Deal Killers Confirmed</p>
              <div className="flex flex-wrap gap-2">
                {deal.deal_killers_confirmed.map((killer, i) => (
                  <span key={i} className="badge bg-red-50 text-apple-red">{killer}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recommended Action */}
      <div className={`card border-l-4 ${summary.recommended_next_action === 'SEND_RANGE' ? 'border-apple-blue bg-blue-50' : summary.recommended_next_action === 'CALL_BACK' ? 'border-apple-amber bg-amber-50' : 'border-apple-secondary'}`}>
        <h2 className="text-lg font-semibold text-apple-primary mb-2">Recommended Next Action</h2>
        <Badge variant="action" value={summary.recommended_next_action || 'N/A'} className="mb-3" />
        {summary.action_rationale && (
          <p className="text-sm text-apple-primary mt-3">{summary.action_rationale}</p>
        )}
      </div>
    </div>
  )
}
