import type { StudentCompetencyProgress } from '@/features/competencies'
import type { StudentProfileAcademics, StudentProfileAttendance } from '@/features/student-profile'

export interface ParentChild {
  id: string
  first_name: string
  last_name: string
  student_number: string | null
  date_of_birth: string | null
  relationship: string
  class: {
    id: string
    name: string
    grade_level: string | null
    subject: string | null
  }
  academic_year: {
    id: number | null
    name: string
    status: string | null
  }
  institution: {
    id: number
    name: string
    name_ar: string | null
    allow_parent_messaging: boolean
  } | null
  teacher: { id: number; name: string } | null
}

export interface ParentChildOverview {
  student: {
    id: string
    first_name: string
    last_name: string
    student_number: string | null
    date_of_birth: string | null
  }
  enrollment: {
    class: ParentChild['class']
    teacher: ParentChild['teacher']
    academic_year: ParentChild['academic_year']
    institution: ParentChild['institution']
  }
  performance: {
    term: number
    average: number | null
    remark: string | null
    academic_year: string
  } | null
  attendance: {
    absences: number
    tardiness: number
    justified_absences: number
    unjustified_absences: number
  }
  behavior: {
    positive_notes: number
    negative_notes: number
    disciplinary_reports: number
    open_alerts: number
  }
}

export interface ParentChildAcademics {
  academics: StudentProfileAcademics
  competencies: StudentCompetencyProgress
  teacher_observations: {
    id: number
    date: string | null
    observation_type: string
    notes: string | null
  }[]
}

export interface ParentChildBehavior {
  positive_notes: {
    id: number
    category: string
    content: string
    noted_on: string
    author: string | null
    academic_year: string | null
  }[]
  negative_notes: {
    id: number
    category: string
    content: string
    noted_on: string
    author: string | null
    academic_year: string | null
  }[]
  disciplinary_reports: {
    id: number
    report_number: string
    report_date: string
    academic_year: string
    incident_description: string
    sanctions: string[]
    other_sanction: string | null
    teacher: string | null
  }[]
  review_alerts: {
    id: number
    week_start_date: string | null
    observation_type: string
    observation_notes: string | null
    alert_resolved: boolean
  }[]
}

export interface ParentNotification {
  type: 'attendance' | 'behavior' | 'academic'
  severity: 'warning' | 'info'
  code: string
  count: number
}

export interface ParentAnnouncement {
  id: number
  title: string
  body: string
  audience: string
  author: string | null
  published_at: string
}

export interface ParentMessageItem {
  id: number
  subject: string
  body: string
  sender: { id: number | null; name: string | null; role: string | null }
  recipient: { id: number; name: string } | null
  student: { id: string; name: string } | null
  read_at: string | null
  created_at: string
}

export interface ParentMessagesResponse {
  messaging_enabled: boolean
  messages: ParentMessageItem[]
}

export type ParentChildAttendance = StudentProfileAttendance
