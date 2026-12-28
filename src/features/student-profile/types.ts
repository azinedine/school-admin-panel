import type { AcademicYearStatus } from '@/features/academic-years'

export interface StudentSummary {
  id: string
  first_name: string
  last_name: string
  student_number: string | null
  special_case: string | null
  class: {
    id: string
    name: string
    grade_level: string | null
  }
  academic_year: string
  teacher: string | null
}

export interface StudentDirectoryResponse {
  data: StudentSummary[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

export interface StudentProfilePermissions {
  can_manage_records: boolean
  can_edit_attendance: boolean
  can_view_administrative_notes: boolean
  year_locked: boolean
}

export interface ProfileAcademicYearRef {
  id: number | null
  name: string
  status: AcademicYearStatus | null
}

export interface ProfileTermResult {
  term: 1 | 2 | 3
  has_results: boolean
  behavior: number
  applications: number
  notebook: number
  assignment: number
  exam: number
  absences: number
  tardiness: number
  continuous_assessment: number | null
  average: number | null
  remark: string | null
}

export interface StudentProfileOverview {
  student: {
    id: string
    first_name: string
    last_name: string
    student_number: string | null
    date_of_birth: string | null
    age: number | null
    special_case: string | null
  }
  viewing_enrollment_id: string
  enrollment: {
    id: string
    is_latest: boolean
    class: {
      id: string
      name: string
      subject: string | null
      grade_level: string | null
    }
    teacher: { id: number | null; name: string | null }
    academic_year: ProfileAcademicYearRef
    institution: { id: number; name: string; name_ar: string | null } | null
    enrolled_on: string | null
  }
  enrollments_count: number
  first_enrolled_on: string | null
  performance: (ProfileTermResult & { academic_year: string }) | null
  attendance: {
    absences: number
    tardiness: number
    justified_absences: number
    unjustified_absences: number
  }
  behavior: {
    reports: number
    positive_notes: number
    negative_notes: number
    open_alerts: number
  }
  permissions: StudentProfilePermissions
}

export interface ProfileEnrollmentAcademics {
  enrollment_id: string
  is_current: boolean
  academic_year: ProfileAcademicYearRef
  class: {
    id: string
    name: string
    subject: string | null
    grade_level: string | null
  }
  terms: ProfileTermResult[]
  terms_with_results: number
  year_average: number | null
}

export interface StudentProfileAcademics {
  enrollments: ProfileEnrollmentAcademics[]
  notes: {
    graded_term_rule: string
    scope: string
  }
}

export interface AttendanceSummary {
  absences: number
  tardiness: number
  justified_absences: number
  unjustified_absences: number
}

export interface StudentAttendanceRecord {
  id: string
  grade_student_id: string
  term: 1 | 2 | 3
  date: string
  time: string | null
  type: 'absence' | 'tardiness'
  justified: boolean
  justification_reason: string | null
  academic_year?: string
  created_at: string
}

export interface StudentProfileAttendance {
  summary: AttendanceSummary
  per_enrollment: {
    enrollment_id: string
    academic_year: ProfileAcademicYearRef
    total: AttendanceSummary
    terms: ({ term: 1 | 2 | 3 } & AttendanceSummary)[]
  }[]
  records: StudentAttendanceRecord[]
  permissions: StudentProfilePermissions
}

export type StudentNoteCategory = 'positive' | 'negative' | 'administrative'

export interface StudentNote {
  id: number
  grade_student_id: string
  category: StudentNoteCategory
  content: string
  noted_on: string
  academic_year?: string
  author: { id: number | null; name: string | null } | null
  created_at: string
}

export interface DisciplinaryReportItem {
  id: number
  report_number: string
  report_date: string
  academic_year: string
  incident_description: string
  sanctions: string[]
  other_sanction: string | null
  status: string
  teacher: string | null
}

export interface ReviewIssueItem {
  id: number
  year: number
  week_number: number
  week_start_date: string
  observation_type: string
  observation_notes: string | null
  alert_resolved: boolean
  resolved_at: string | null
}

export interface StudentProfileBehavior {
  positive_notes: StudentNote[]
  negative_notes: StudentNote[]
  administrative_notes: StudentNote[] | null
  disciplinary_reports: DisciplinaryReportItem[]
  follow_up: {
    weeks_reviewed: number
    weeks_with_issues: number
    open_alerts: number
    issues: ReviewIssueItem[]
  }
  permissions: StudentProfilePermissions
}

export type StudentDocumentType = 'certificate' | 'identity' | 'medical' | 'transfer' | 'other'

export interface StudentDocument {
  id: number
  grade_student_id: string
  type: StudentDocumentType
  title: string
  original_name: string
  mime: string
  size: number
  uploaded_by: string | null
  created_at: string
}

export interface EnrollmentHistoryItem {
  enrollment_id: string
  academic_year: ProfileAcademicYearRef
  class: { id: string; name: string; subject: string | null; grade_level: string | null }
  teacher: string | null
  enrolled_on: string | null
  outcome: 'promoted' | 'repeated' | 'graduated' | 'left' | 'skipped' | null
  carried_from: string | null
}

export interface TransferRecord {
  id: number
  date: string
  from_class: string | null
  to_class: string | null
  performed_by: string | null
}

export interface StudentProfileDocuments {
  documents: StudentDocument[]
  enrollment_history: EnrollmentHistoryItem[]
  transfers: TransferRecord[]
  permissions: StudentProfilePermissions
}

export interface TimelineEvent {
  type: string
  date: string
  ref: string
  academic_year: string
  data: Record<string, unknown>
}

export interface StudentProfileTimeline {
  events: TimelineEvent[]
  permissions: StudentProfilePermissions
}
