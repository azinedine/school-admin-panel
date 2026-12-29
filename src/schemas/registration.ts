import { z } from 'zod'
import { isGradeValidForEducationLevel, type EducationLevel } from '@/config/education-levels'

const PHONE_REGEX = /^(\+?\d{1,3}[- ]?)?\d{8,12}$/
const todayStr = () => new Date().toISOString().slice(0, 10)

/**
 * Registration Form Schema
 * Validates all fields per role with strict conditional rules, password confirmation,
 * phone format, and date checks.
 */
export const createRegistrationSchema = (t: (key: string) => string) => {
  const baseSchema = z.object({
    name: z.string().min(2, t('auth.validation.nameLength')),
    email: z.string().email(t('auth.validation.emailInvalid')),
    password: z.string().min(8, t('auth.validation.passwordLength')),
    password_confirmation: z.string().min(1, t('auth.validation.confirmPasswordRequired')),
    education_level: z.enum(['middle', 'secondary'], { message: t('auth.validation.educationLevelRequired') }),
    wilaya: z.string().min(1, t('auth.validation.wilayaRequired')),
    municipality: z.string().min(1, t('auth.validation.municipalityRequired')),
    institution_id: z.string().min(1, t('auth.validation.institutionRequired')),
  })

  const personalFields = z.object({
    gender: z.enum(['male', 'female'], { message: t('auth.validation.genderRequired') }),
    date_of_birth: z
      .string()
      .min(1, t('auth.validation.dobRequired'))
      .refine((v) => v < todayStr(), t('auth.validation.dobInvalid')),
  })

  const teacherFields = personalFields.extend({
    phone: z
      .string()
      .min(1, t('auth.validation.phoneRequired'))
      .regex(PHONE_REGEX, t('auth.validation.phoneInvalid')),
    years_of_experience: z.coerce
      .number()
      .min(0, t('auth.validation.experienceRequired'))
      .max(60, t('auth.validation.experienceMax')),
    subjects: z
      .array(z.string())
      .min(1, t('auth.validation.subjectsRequired'))
      .superRefine((val, ctx) => {
        const unique = Array.from(new Set(val))
        if (unique.length !== val.length) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: t('auth.validation.duplicateItems') })
          return
        }
        if (val.length > 2) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: t('auth.validation.maxSubjects') })
          return
        }
        if (val.length === 2) {
          const valid =
            (val.includes('arabic') && val.includes('islamic')) ||
            (val.includes('history') && val.includes('civic'))
          if (!valid) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: t('auth.validation.invalidSubjectCombination') })
          }
        }
      }),
    levels: z.array(z.string()).min(1, t('auth.validation.levelsRequired')),
  })

  const studentFields = personalFields.extend({
    class: z.string().min(1, t('auth.validation.classRequired')),
  })

  const adminFields = z.object({
    department: z.string().min(1, t('auth.validation.departmentRequired')),
    position: z.string().min(1, t('auth.validation.positionRequired')),
    dateOfHiring: z
      .string()
      .min(1, t('auth.validation.hiringDateRequired'))
      .refine((v) => v <= todayStr(), t('auth.validation.hiringDateInvalid')),
    officeLocation: z.string().min(1, t('auth.validation.officeLocationRequired')),
    workPhone: z
      .string()
      .min(1, t('auth.validation.workPhoneRequired'))
      .regex(PHONE_REGEX, t('auth.validation.phoneInvalid')),
    notes: z.string().max(1000).optional(),
  })

  return z
    .discriminatedUnion('role', [
      baseSchema.extend({ role: z.literal('student') }).merge(studentFields),
      baseSchema.extend({ role: z.literal('teacher') }).merge(teacherFields),
      baseSchema.extend({ role: z.literal('admin') }).merge(adminFields),
    ])
    .superRefine((data, ctx) => {
      if (data.password !== data.password_confirmation) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['password_confirmation'],
          message: t('auth.validation.passwordMismatch'),
        })
      }

      if (data.role === 'student' && !isGradeValidForEducationLevel(data.education_level as EducationLevel, data.class)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['class'],
          message: t('auth.validation.gradeLevelMismatch'),
        })
      }

      if (
        data.role === 'teacher' &&
        data.levels.some((lvl) => !isGradeValidForEducationLevel(data.education_level as EducationLevel, lvl))
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['levels'],
          message: t('auth.validation.gradeLevelMismatch'),
        })
      }
    })
}

export type RegistrationFormData = z.infer<ReturnType<typeof createRegistrationSchema>>

export interface RegistrationPayload {
  name: string
  email: string
  password: string
  password_confirmation: string
  role: 'student' | 'teacher' | 'admin'
  education_level?: 'middle' | 'secondary'
  wilaya: string
  municipality: string
  institution_id: string
  gender?: 'male' | 'female'
  date_of_birth?: string
  phone?: string
  years_of_experience?: number
  subjects?: string[]
  levels?: string[]
  class?: string
  department?: string
  position?: string
  date_of_hiring?: string
  work_phone?: string
  office_location?: string
  notes?: string
}

export interface RegistrationFormState {
  name: string
  email: string
  password: string
  password_confirmation: string
  role: 'admin' | 'teacher' | 'student'
  education_level?: 'middle' | 'secondary'
  wilaya: string
  municipality: string
  institution_id: string
  gender?: 'male' | 'female'
  date_of_birth: string
  phone: string
  years_of_experience?: number
  subjects: string[]
  levels: string[]
  class: string
  department: string
  position: string
  dateOfHiring: string
  officeLocation: string
  workPhone: string
  notes: string
}

export const registrationDefaults: RegistrationFormState = {
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
  role: 'student',
  education_level: undefined,
  wilaya: '',
  municipality: '',
  institution_id: '',
  gender: undefined,
  date_of_birth: '',
  phone: '',
  years_of_experience: undefined,
  subjects: [],
  levels: [],
  class: '',
  department: '',
  position: '',
  dateOfHiring: '',
  officeLocation: '',
  workPhone: '',
  notes: '',
}
