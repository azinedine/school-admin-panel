/**
 * Academic Year types (match App\Http\Resources\AcademicYearResource and the transition API).
 */

export type AcademicYearStatus = 'draft' | 'active' | 'closed' | 'archived'

export interface AcademicYear {
    id: number
    institution_id: number
    name: string // 2026/2027
    start_date: string // YYYY-MM-DD
    end_date: string
    status: AcademicYearStatus
    is_active: boolean
    is_locked: boolean
    classes_count?: number
    closed_at: string | null
    archived_at: string | null
    created_at: string
    updated_at: string
    can: { update: boolean; delete: boolean; transition: boolean } | null
}

export interface CreateAcademicYearRequest {
    institution_id?: number // super admin only
    name: string
    start_date: string
    end_date: string
    activate?: boolean
}

export type UpdateAcademicYearRequest = Partial<Omit<CreateAcademicYearRequest, 'institution_id' | 'activate'>>

// ---- Transition ----

export type TransitionAction = 'promote' | 'repeat' | 'graduate' | 'leave'

export interface TransitionTarget {
    name: string | null
    grade_level: string | null
    existing_class_id: string | null
}

export interface TransitionPreviewStudent {
    id: string
    student_number: string | null
    first_name: string
    last_name: string
    already_transitioned: boolean
    suggested_action: TransitionAction | null
}

export interface TransitionPreviewClass {
    id: string
    name: string
    subject: string | null
    grade_level: string | null
    teacher: { id: number | null; name: string | null }
    is_final_level: boolean
    level_recognized: boolean
    default_action: TransitionAction
    promote_target: TransitionTarget | null
    repeat_target: TransitionTarget
    students: TransitionPreviewStudent[]
}

export interface TransitionPreview {
    from_year: { id: number; name: string; status: AcademicYearStatus }
    to_year: { id: number; name: string; status: AcademicYearStatus }
    warnings: string[]
    totals: { classes: number; students: number; already_transitioned: number }
    classes: TransitionPreviewClass[]
}

export interface ExecuteTransitionRequest {
    to_year_id: number
    confirm: true
    activate_target?: boolean
    close_source?: boolean
    classes: {
        class_id: string
        default_action: TransitionAction
        promote_target?: { name?: string | null; grade_level?: string | null }
        repeat_target?: { name?: string | null; grade_level?: string | null }
        exceptions?: { student_id: string; action: TransitionAction; note?: string }[]
    }[]
}

export interface TransitionResult {
    id: number
    summary: {
        promoted: number
        repeated: number
        graduated: number
        left: number
        skipped: number
        classes_created: number
    } | null
    from_year?: AcademicYear
    to_year?: AcademicYear
}
