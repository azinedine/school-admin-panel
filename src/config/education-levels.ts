export type EducationLevel = 'middle' | 'secondary'

export type MiddleGrade = '1AM' | '2AM' | '3AM' | '4AM'
export type SecondaryGrade = '1AS' | '2AS' | '3AS'
export type GradeCode = MiddleGrade | SecondaryGrade

export interface GradeOption {
  code: GradeCode
  label_ar: string
  label_fr: string
  label_en: string
}

export interface EducationLevelConfig {
  value: EducationLevel
  code: 'CEM' | 'LYCEE'
  label_ar: string
  label_fr: string
  label_en: string
}

export const EDUCATION_LEVELS: ReadonlyArray<EducationLevelConfig> = [
  {
    value: 'middle',
    code: 'CEM',
    label_ar: 'التعليم المتوسط (CEM)',
    label_fr: 'Enseignement Moyen (CEM)',
    label_en: 'Middle School (CEM)',
  },
  {
    value: 'secondary',
    code: 'LYCEE',
    label_ar: 'التعليم الثانوي (Lycée)',
    label_fr: 'Enseignement Secondaire (Lycée)',
    label_en: 'Secondary School (Lycée)',
  },
] as const

export const GRADES_BY_EDUCATION_LEVEL: Record<EducationLevel, ReadonlyArray<GradeOption>> = {
  middle: [
    { code: '1AM', label_ar: 'السنة الأولى متوسط (1AM)', label_fr: '1ère Année Moyenne (1AM)', label_en: '1st Year Middle (1AM)' },
    { code: '2AM', label_ar: 'السنة الثانية متوسط (2AM)', label_fr: '2ème Année Moyenne (2AM)', label_en: '2nd Year Middle (2AM)' },
    { code: '3AM', label_ar: 'السنة الثالثة متوسط (3AM)', label_fr: '3ème Année Moyenne (3AM)', label_en: '3rd Year Middle (3AM)' },
    { code: '4AM', label_ar: 'السنة الرابعة متوسط (4AM)', label_fr: '4ème Année Moyenne (4AM)', label_en: '4th Year Middle (4AM)' },
  ],
  secondary: [
    { code: '1AS', label_ar: 'السنة الأولى ثانوي (1AS)', label_fr: '1ère Année Secondaire (1AS)', label_en: '1st Year Secondary (1AS)' },
    { code: '2AS', label_ar: 'السنة الثانية ثانوي (2AS)', label_fr: '2ème Année Secondaire (2AS)', label_en: '2nd Year Secondary (2AS)' },
    { code: '3AS', label_ar: 'السنة الثالثة ثانوي (3AS)', label_fr: '3ème Année Secondaire (3AS)', label_en: '3rd Year Secondary (3AS)' },
  ],
} as const

export function getGradesForEducationLevel(level?: EducationLevel): ReadonlyArray<GradeOption> {
  if (!level) return []
  return GRADES_BY_EDUCATION_LEVEL[level] ?? []
}

export function isGradeValidForEducationLevel(
  level: EducationLevel | undefined,
  grade: string | undefined
): boolean {
  if (!level || !grade) return false
  return GRADES_BY_EDUCATION_LEVEL[level].some((g) => g.code === grade)
}
