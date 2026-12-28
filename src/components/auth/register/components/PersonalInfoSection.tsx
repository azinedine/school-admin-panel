import { useFormContext, type FieldError } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { DatePicker, SelectField, TextField } from '@/components/ui/form-fields'

export function PersonalInfoSection() {
  const { t } = useTranslation()
  const { setValue, watch, formState: { errors } } = useFormContext()
  const gender = watch('gender')

  const genderOptions = [
    { value: 'male', label: t('profilePage.male') },
    { value: 'female', label: t('profilePage.female') },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <TextField
        name="name_ar"
        label={t('profilePage.arabicName')}
        placeholder={t('auth.register.nameArPlaceholder')}
        dir="rtl"
        required
      />

      <SelectField
        label={t('profilePage.gender')}
        value={gender}
        onChange={(val) => setValue('gender', val, { shouldValidate: true })}
        options={genderOptions}
        placeholder={t('auth.register.selectGender')}
        error={errors.gender as FieldError | undefined}
        required
      />

      <DatePicker
        name="date_of_birth"
        label={t('profilePage.dateOfBirth')}
        required
      />
    </div>
  )
}
