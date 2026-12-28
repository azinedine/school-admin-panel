/**
 * Grades API Types
 * 
 * Types for the grades management feature matching the backend API.
 */

export interface GradeClass {
    id: string
    user_id: number
    name: string
    subject: string | null
    grade_level: string | null
    coefficient?: number
    academic_year: string
    academic_year_id: number | null
    created_at: string
    updated_at: string
    students?: GradeStudent[]
}

export interface GradeStudent {
    id: string
    grade_class_id: string
    student_number: string | null
    last_name: string
    first_name: string
    date_of_birth: string | null
    special_case: string | null
    sort_order: number
    // Flat grade fields for current term (from API)
    behavior: number
    applications: number
    notebook: number
    assignment: number
    exam: number
    // Server-computed fields
    absences?: number
    tardiness?: number
    continuous_assessment?: number
    final_average?: number
    has_results?: boolean
    remark?: string
    audits_count?: number
    // Pedagogical tracking fields for current term
    oral_interrogation: boolean
    notebook_checked: boolean
    last_interrogation_at: string | null
    last_notebook_check_at: string | null
    // Report indicator (count of student reports)
    reports_count: number
}

export interface StudentGrade {
    id: number
    grade_student_id: string
    term: 1 | 2 | 3
    behavior: number
    applications: number
    notebook: number
    assignment: number
    exam: number
}

// Request types
export interface GradingRule {
    id?: number
    institution_id?: number
    continuous_weight: number
    assignment_weight: number
    exam_weight: number
    passing_threshold: number
    allow_class_ranking: boolean
}

export interface GradeAuditItem {
    id: number
    term: number
    field: string
    previous_value: number | null
    new_value: number
    changed_by: string | null
    changed_at: string
    reason: string | null
}

export interface ClassGradeReport {
    class: {
        id: string
        name: string
        subject: string | null
        grade_level: string | null
        coefficient: number
        academic_year: string
    }
    rules: GradingRule
    summary: {
        total_students: number
        class_annual_average: number | null
        passing_rate: number | null
    }
    trimester_comparisons: {
        term: 1 | 2 | 3
        graded_count: number
        average: number | null
        passing_rate: number | null
    }[]
    students: {
        student_id: string
        student_number: string | null
        student_name: string
        term_1: number | null
        term_2: number | null
        term_3: number | null
        annual_average: number | null
        remark: string | null
        rank: number | null
    }[]
}

export interface CreateGradeClassRequest {
    name: string
    subject?: string
    grade_level?: string
    coefficient?: number
    academic_year?: string
    academic_year_id?: number
}

export interface UpdateGradeClassRequest {
    name?: string
    subject?: string
    grade_level?: string
}

export interface CreateStudentRequest {
    student_number?: string
    last_name: string
    first_name: string
    date_of_birth?: string
    special_case?: string | null
}

export interface BatchCreateStudentsRequest {
    students: CreateStudentRequest[]
}

export interface UpdateStudentRequest {
    student_number?: string
    last_name?: string
    first_name?: string
    date_of_birth?: string
    special_case?: string | null
}

export interface UpdateGradeRequest {
    term: 1 | 2 | 3
    behavior?: number
    applications?: number
    notebook?: number
    assignment?: number
    exam?: number
}

export interface BatchUpdateGradesRequest {
    term: 1 | 2 | 3
    grades: {
        student_id: string
        behavior?: number
        applications?: number
        notebook?: number
        assignment?: number
        exam?: number
    }[]
}

export interface ReorderStudentsRequest {
    order: string[]
}

export interface MoveStudentRequest {
    grade_class_id: string
}

export interface UpdatePedagogicalTrackingRequest {
    term: 1 | 2 | 3
    oral_interrogation?: boolean
    notebook_checked?: boolean
}
