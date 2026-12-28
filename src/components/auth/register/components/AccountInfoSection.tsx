import { useMemo } from 'react'
import { useFormContext, type FieldError } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { PasswordField, SelectField, TextField } from '@/components/ui/form-fields'

function getPasswordStrength(pw: string): { score: number; labelKey: string; color: string } {
  if (!pw) return { score: 0, labelKey: 'weak', color: 'bg-muted' }
  let score = 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++

  if (score <= 1) return { score: 1, labelKey: 'weak', color: 'bg-red-500' }
  if (score === 2) return { score: 2, labelKey: 'fair', color: 'bg-amber-500' }
  if (score === 3) return { score: 3, labelKey: 'good', color: 'bg-blue-500' }
  return { score: 4, labelKey: 'strong', color: 'bg-green-600' }
}

export function AccountInfoSection() {
  const { t } = useTranslation()
  const { watch, setValue, clearErrors, formState: { errors } } = useFormContext()
  const role = watch('role')
  const password = watch('password') || ''

  const strength = useMemo(() => getPasswordStrength(password), [password])

  const roleOptions = [
    { value: 'student', label: t('auth.roles.student') },
    { value: 'teacher', label: t('auth.roles.teacher') },
    { value: 'admin', label: t('auth.roles.admin') },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <TextField
          name="name"
          label={t('auth.register.name')}
          placeholder={t('auth.register.name')}
          required
        />
        <TextField
          name="email"
          label={t('auth.login.email')}
          placeholder={t('auth.register.emailPlaceholder')}
          type="email"
          required
        />
        <SelectField
          label={t('auth.register.role')}
          value={role}
          onChange={(val) => {
            setValue('role', val, { shouldValidate: true })
            clearErrors()
          }}
          options={roleOptions}
          placeholder={t('auth.register.selectRole')}
          error={errors.role as FieldError}
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <PasswordField
            name="password"
            label={t('auth.login.password')}
            placeholder={t('auth.register.passwordPlaceholder')}
            required
          />
          {password && (
            <div className="space-y-1">
              <div className="grid grid-cols-4 gap-1 h-1.5">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className={`rounded-full transition-colors ${step <= strength.score ? strength.color : 'bg-muted'}`}
                  />
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">
                {t(`auth.register.passwordStrength.${strength.labelKey}`, strength.labelKey)}
              </p>
            </div>
          )}
        </div>

        <PasswordField
          name="password_confirmation"
          label={t('auth.register.confirmPassword', 'Confirm Password')}
          placeholder={t('auth.register.confirmPasswordPlaceholder', 'Re-enter password')}
          required
        />
      </div>
    </div>
  )
}
