import type { AcademicYearStatus } from '@/features/academic-years'

export interface AdminDashboardData {
  general: {
    total_students: number
    total_teachers: number
    total_classes: number
    active_academic_year: {
      id: number
      name: string
      status: AcademicYearStatus
      start_date: string
      end_date: string
    } | null
    selected_academic_year_id: number | null
    attendance_rate: number | null
    average_performance: number | null
  }
  attendance_monitoring: {
    today_absences: number
    today_tardiness: number
    trends: {
      date: string
      absences: number
      tardiness: number
      justified: number
    }[]
    high_absence_classes: {
      class_id: string
      class_name: string
      grade_level: string | null
      teacher_name: string | null
      students_count: number
      absences_count: number
      tardiness_count: number
      absences_per_student: number
    }[]
  }
  academic_analytics: {
    by_class: {
      class_id: string
      class_name: string
      subject: string | null
      grade_level: string | null
      students_count: number
      graded_entries: number
      average: number | null
      passing_rate: number | null
    }[]
    by_subject: {
      subject: string
      classes_count: number
      average: number
      passing_rate: number
    }[]
    trimester_comparisons: {
      term: 1 | 2 | 3
      graded_count: number
      average: number | null
      passing_rate: number | null
    }[]
    students_requiring_support: {
      student_id: string
      student_name: string
      student_number: string | null
      class_name: string | null
      latest_average: number | null
      weak_competencies_count: number
    }[]
  }
  administrative_overview: {
    recent_enrollments: {
      id: string
      name: string
      student_number: string | null
      class_name: string | null
      academic_year: string | null
      enrolled_at: string | null
    }[]
    teacher_assignments: {
      id: number
      name: string
      subjects: string[]
      employment_status: string
      classes_count: number
      students_count: number
    }[]
    pending_operations: {
      unresolved_review_alerts: number
      draft_reports: number
      unjustified_absences: number
      draft_academic_years: number
    }
    recent_activity: {
      type: string
      title: string
      actor: string | null
      date: string | null
    }[]
  }
  notifications: {
    category: 'administrative' | 'academic' | 'attendance' | 'pending'
    severity: 'warning' | 'info'
    code: string
    count: number
  }[]
}
