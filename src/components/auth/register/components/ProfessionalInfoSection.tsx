import { useTranslation } from 'react-i18next'
import { TextField } from '@/components/ui/form-fields'

export function ProfessionalInfoSection() {
  const { t } = useTranslation()

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <TextField
        name="phone"
        label={t('profilePage.phone')}
        type="tel"
        placeholder={t('auth.register.phonePlaceholder')}
        required
      />

      <TextField
        name="years_of_experience"
        label={t('auth.register.experienceYears', 'Experience (in years)')}
        type="number"
        min={0}
        max={60}
        placeholder={t('auth.register.experiencePlaceholder')}
        required
      />
    </div>
  )
}
