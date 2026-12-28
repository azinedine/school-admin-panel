import { useMemo } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useRegister } from '@/hooks/use-auth'
import {
  createRegistrationSchema,
  registrationDefaults,
  type RegistrationFormData,
  type RegistrationPayload,
} from '@/schemas/registration'

export function useRegisterForm() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.dir() === 'rtl'
  const { mutate: registerUser, isPending: loading } = useRegister()

  const registrationSchema = useMemo(() => createRegistrationSchema(t), [t])

  const methods = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema) as Resolver<RegistrationFormData>,
    defaultValues: registrationDefaults as unknown as RegistrationFormData,
    mode: 'onChange',
  })

  const { handleSubmit, watch } = methods
  const role = watch('role')

  const onSubmit = (data: RegistrationFormData) => {
    if (loading) return

    const basePayload = {
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      password: data.password,
      password_confirmation: data.password_confirmation,
      role: data.role,
      wilaya: data.wilaya,
      municipality: data.municipality,
      institution_id: data.institution_id,
    }

    let rolePayload: Partial<RegistrationPayload> = {}

    if (data.role === 'teacher') {
      rolePayload = {
        name_ar: data.name_ar.trim(),
        gender: data.gender,
        date_of_birth: data.date_of_birth,
        phone: data.phone.trim(),
        years_of_experience: data.years_of_experience,
        subjects: Array.from(new Set(data.subjects)),
        levels: Array.from(new Set(data.levels)),
      }
    } else if (data.role === 'student') {
      rolePayload = {
        name_ar: data.name_ar.trim(),
        gender: data.gender,
        date_of_birth: data.date_of_birth,
        class: data.class,
      }
    } else if (data.role === 'admin') {
      rolePayload = {
        department: data.department.trim(),
        position: data.position.trim(),
        date_of_hiring: data.dateOfHiring,
        work_phone: data.workPhone.trim(),
        office_location: data.officeLocation.trim(),
        notes: data.notes?.trim() || undefined,
      }
    }

    // Only active role fields are ever included in the submitted payload
    registerUser({ ...basePayload, ...rolePayload } as RegistrationPayload)
  }

  const onError = () => {
    toast.error(t('auth.validation.checkFields', 'Please check the form for errors'))
  }

  return {
    methods,
    handleSubmit,
    onSubmit,
    onError,
    loading,
    role,
    t,
    isRTL,
  }
}
