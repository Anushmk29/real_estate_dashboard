// Qualification Evaluations
export interface StageEvaluation {
  score: number
  status: string
  observations: string
  missing_elements?: string[]
}

export interface SellerIntelligence {
  urgency_level: string
  motivation_score: number
  price_expectation: string
  financial_pressure: string
  implied_reason: string
  stated_reason: string
}

export interface DealAnalysis {
  deal_probability: string
  risk_factors: string[]
  deal_killers_confirmed: string[]
  deal_killers_suspected: string[]
  recommended_closing_frame: string
}

export interface CRMChecklist {
  rapport_built: boolean | string
  motive_understood: boolean | string
  callback_scheduled: boolean | string
  deal_killers_noted: boolean | string
  property_facts_collected: boolean | string
  price_expectation_captured: boolean | string
  crm_completion_score: number
  [key: string]: any
}

export interface QualificationSummary {
  rapport_quality: string
  script_adherence_score: number
  recommended_next_action: string
  action_rationale: string
  script_adherence_confidence: string
}

export interface QualificationEvaluation {
  id: string
  created_at: string
  caller_name: string
  number: string
  completion_status: string
  evaluability_note: string
  stage_evaluation: Record<string, StageEvaluation>
  seller_intelligence: SellerIntelligence
  deal_analysis: DealAnalysis
  crm_checklist: CRMChecklist
  summary: QualificationSummary
}

// Closing Call Evaluations
export interface OfferStructureAnalysis {
  min_cash_presented: number
  max_cash_presented: number
  owner_finance_presented: boolean
  double_close_or_jv_presented: boolean
  sequence_followed: boolean
  sequence_notes: string
}

export interface NegotiationAnalysis {
  seller_floor_identified: boolean
  blame_shifted_to_market: boolean
  silence_leverage_used: boolean
  caller_maintained_control: boolean
  price_capitulation_observed: boolean
  negotiation_quality: string
  [key: string]: any
}

export interface DealOutcome {
  outcome: string
  outcome_confidence: string
  contract_signed_on_call: boolean
  crm_status_recommendation: string
}

export interface ClosingSummary {
  closing_execution_score: number
  closing_execution_confidence: string
  deal_probability: string
  strengths: string[]
  weaknesses: string[]
  coaching_feedback: string[]
}

export interface ClosingEvaluation {
  id: string
  created_at: string
  caller_name: string
  number: string
  completion_status: string
  evaluability_note: string
  stage_evaluation: Record<string, StageEvaluation>
  offer_structure_analysis: OfferStructureAnalysis
  negotiation_analysis: NegotiationAnalysis
  deal_outcome: DealOutcome
  summary: ClosingSummary
}
