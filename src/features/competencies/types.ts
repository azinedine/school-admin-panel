export type CompetencyLevel = 'non_acquired' | 'in_progress' | 'acquired' | 'mastered'

export interface SubjectRef {
  id: number
  name: string
  name_ar: string | null
}

export interface LevelRef {
  id: number
  name: string
  name_ar: string | null
}

export interface CompetencyObjective {
  id: number
  title: string
  title_ar: string | null
  sort_order: number
}

export interface CompetencyCriterion {
  id: number
  competency_objective_id: number | null
  title: string
  title_ar: string | null
  sort_order: number
}

export interface Competency {
  id: number
  learning_domain_id: number
  code: string | null
  title: string
  title_ar: string | null
  description: string | null
  sort_order: number
  is_active: boolean
  learning_domain?: {
    id: number
    name: string
    name_ar: string | null
    subject: SubjectRef | null
    level: LevelRef | null
  }
  objectives?: CompetencyObjective[]
  criteria?: CompetencyCriterion[]
}

export interface LearningDomain {
  id: number
  institution_id: number | null
  subject_id: number
  level_id: number
  subject?: SubjectRef
  level?: LevelRef
  name: string
  name_ar: string | null
  description: string | null
  sort_order: number
  is_active: boolean
  competencies?: Competency[]
}

export interface ClassStudentEvaluationRow {
  student_id: string
  student_number: string | null
  first_name: string
  last_name: string
  evaluation: {
    id: number
    level: CompetencyLevel
    observation: string | null
    evaluated_by: string | null
    evaluated_at: string | null
    audits_count: number
  } | null
}

export interface CompetencyEvaluationAudit {
  id: number
  previous_level: CompetencyLevel | null
  new_level: CompetencyLevel
  previous_observation: string | null
  new_observation: string | null
  changed_by: string | null
  changed_at: string
  reason: string | null
}

export interface StudentCompetencyProgress {
  student: {
    id: string
    first_name: string
    last_name: string
    student_number: string | null
    class_name: string
    academic_year: string
  }
  summary: {
    total_evaluated: number
    non_acquired: number
    in_progress: number
    acquired: number
    mastered: number
  }
  difficulties: StudentCompetencyProgressItem[]
  competencies: StudentCompetencyProgressItem[]
}

export interface StudentCompetencyProgressItem {
  competency: {
    id: number
    code: string | null
    title: string
    title_ar: string | null
    domain: string
    domain_ar: string | null
    subject: string | null
    subject_ar: string | null
    level_name: string | null
  }
  latest_level: CompetencyLevel
  needs_remediation: boolean
  history: {
    evaluation_id: number
    academic_year: string
    term: 1 | 2 | 3
    level: CompetencyLevel
    score: number
    observation: string | null
    evaluated_by: string | null
    evaluated_at: string | null
  }[]
}

export interface ClassCompetencyAnalytics {
  class: {
    id: string
    name: string
    grade_level: string | null
    total_students: number
  }
  summary: {
    competencies_evaluated: number
    average_acquisition_rate: number | null
    low_acquisition_count: number
    students_needing_remediation: number
  }
  competencies: {
    competency_id: number
    code: string | null
    title: string
    title_ar: string | null
    domain: string
    subject: string | null
    total_students: number
    evaluated_count: number
    distribution: Record<CompetencyLevel, number>
    acquisition_rate: number
    is_low_acquisition: boolean
  }[]
  low_acquisition_competencies: ClassCompetencyAnalytics['competencies']
  students_requiring_remediation: {
    student_id: string
    student_number: string | null
    first_name: string
    last_name: string
    weak_competencies: {
      competency_id: number
      title: string
      title_ar: string | null
      level: CompetencyLevel
      term: number
    }[]
  }[]
}

export type RemediationStatus = 'planned' | 'in_progress' | 'completed'

export interface RemediationActivity {
  id: number
  grade_class_id: string
  competency_id: number
  title: string
  description: string | null
  activity_date: string
  status: RemediationStatus
  competency?: {
    id: number
    code: string | null
    title: string
    title_ar: string | null
  }
  teacher?: string | null
  students?: {
    id: number
    grade_student_id: string
    student_name: string | null
    student_number: string | null
    initial_level: CompetencyLevel | null
    post_level: CompetencyLevel | null
    notes: string | null
    completed: boolean
  }[]
  created_at: string
}
