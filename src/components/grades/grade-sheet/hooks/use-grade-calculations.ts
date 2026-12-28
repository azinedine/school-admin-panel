import { useMemo } from 'react'
import type { StudentGrade, CalculatedStudentGrade } from '../types'
import type { GradeStudent } from '@/features/grades'
import type { AttendanceRecord } from '@/store/attendance-store'
import { calculateFinalAverage, getRemarksKey, calculateContinuousAssessment } from '../utils'

/**
 * Hook to normalize and calculate student grades.
 *
 * Responsibility:
 * - Transforms raw API data into `StudentGrade` objects (normalization).
 * - Calculates derived fields like `activityAverage`, `finalAverage`, and `remarks`.
 * - Ensures all numeric fields are valid numbers.
 */
export function useGradeCalculations(
    studentsRaw: GradeStudent[],
    classId: string,
    getStudentAbsenceCount?: (id: string, year: string, term: number) => number,
    getStudentTardinessCount?: (id: string, year: string, term: number) => number,
    year?: string,
    term?: number | string,
    attendanceRecords?: AttendanceRecord[]
) {
    const students: StudentGrade[] = useMemo(() => {
        return studentsRaw.map(s => ({
            id: s.id,
            classId: classId || '',
            lastName: s.last_name,
            firstName: s.first_name,
            dateOfBirth: s.date_of_birth || '',
            behavior: s.behavior !== undefined && s.behavior !== null ? Number(s.behavior) : 5,
            applications: s.applications !== undefined && s.applications !== null ? Number(s.applications) : 5,
            notebook: s.notebook !== undefined && s.notebook !== null ? Number(s.notebook) : 5,
            assignment: s.assignment !== undefined && s.assignment !== null ? Number(s.assignment) : 0,
            exam: s.exam !== undefined && s.exam !== null ? Number(s.exam) : 0,
            specialCase: s.special_case || undefined,
            // Pedagogical tracking fields
            oralInterrogation: Boolean(s.oral_interrogation),
            notebookChecked: Boolean(s.notebook_checked),
            lastInterrogationAt: s.last_interrogation_at || null,
            lastNotebookCheckAt: s.last_notebook_check_at || null,
            // Report indicator
            reportsCount: Number(s.reports_count) || 0,
        }))
    }, [studentsRaw, classId])

    const calculatedStudents: CalculatedStudentGrade[] = useMemo(() => {
        const rawById = new Map(studentsRaw.map(r => [r.id, r]))

        return students.map(student => {
            const raw = rawById.get(student.id)

            // Prefer server-computed values from the centralized backend GradeCalculator
            if (raw && raw.continuous_assessment !== undefined && raw.final_average !== undefined) {
                return {
                    ...student,
                    absences: raw.absences ?? 0,
                    lateness: raw.tardiness ?? 0,
                    activityAverage: raw.continuous_assessment,
                    finalAverage: raw.final_average,
                    remarks: raw.remark ?? getRemarksKey(raw.final_average),
                }
            }

            let absences = 0
            let lateness = 0

            if (attendanceRecords) {
                const yearStr = year || ''
                const termNum = Number(term)
                
                absences = attendanceRecords.filter(
                    r => r.studentId === student.id && 
                         r.year === yearStr && 
                         r.term === termNum && 
                         r.type === 'absence'
                ).length
                
                lateness = attendanceRecords.filter(
                    r => r.studentId === student.id && 
                         r.year === yearStr && 
                         r.term === termNum && 
                         r.type === 'tardiness'
                ).length
            } else {
                absences = getStudentAbsenceCount?.(student.id, year || '', Number(term)) || 0
                lateness = getStudentTardinessCount?.(student.id, year || '', Number(term)) || 0
            }

            const activityAverage = calculateContinuousAssessment(
                student.behavior,
                student.applications,
                student.notebook,
                lateness,
                absences
            )

            const finalAverage = calculateFinalAverage(
                activityAverage,
                student.assignment,
                student.exam
            )

            return {
                ...student,
                absences,
                lateness,
                activityAverage,
                finalAverage,
                remarks: getRemarksKey(finalAverage),
            }
        })
    }, [students, studentsRaw, getStudentAbsenceCount, getStudentTardinessCount, year, term, attendanceRecords])

    return { students, calculatedStudents }
}
