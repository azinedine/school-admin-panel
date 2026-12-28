import { useFormContext, type FieldError } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { SelectField } from '@/components/ui/form-fields'
import { useInstitutionsByLocation, useMunicipalities, useWilayas } from '@/hooks/use-institutions'

export function LocationSection() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.dir() === 'rtl'
  const { watch, setValue, formState: { errors } } = useFormContext()

  const selectedWilaya = watch('wilaya')
  const selectedMunicipality = watch('municipality')
  const selectedInstitution = watch('institution_id')

  const { data: wilayas, isLoading: loadingWilayas } = useWilayas()
  const { data: municipalities, isLoading: loadingMunicipalities } = useMunicipalities(
    selectedWilaya ? parseInt(selectedWilaya, 10) : undefined
  )
  const { data: institutionsData, isLoading: loadingInstitutions } = useInstitutionsByLocation(
    selectedWilaya ? parseInt(selectedWilaya, 10) : undefined,
    selectedMunicipality ? parseInt(selectedMunicipality, 10) : undefined,
    { enabled: !!selectedWilaya && !!selectedMunicipality }
  )

  const institutions = institutionsData?.data || []
  const hasInstitutions = institutions.length > 0
  const noInstitutionsFound = Boolean(selectedMunicipality && !loadingInstitutions && !hasInstitutions)

  const wilayaOptions =
    wilayas?.map((w) => ({
      value: w.id.toString(),
      label: isRTL ? w.name_ar || w.name : w.name,
    })) || []

  const municipalityOptions =
    municipalities?.map((m) => ({
      value: m.id.toString(),
      label: isRTL ? m.name_ar || m.name : m.name,
    })) || []

  const institutionOptions = hasInstitutions
    ? institutions.map((i) => ({
        value: i.id.toString(),
        label: isRTL ? i.name_ar || i.name : i.name,
      }))
    : []

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <SelectField
        label={t('auth.register.wilaya')}
        placeholder={t('auth.register.selectWilaya')}
        options={wilayaOptions}
        value={selectedWilaya}
        onChange={(val) => {
          setValue('wilaya', val, { shouldValidate: true })
          setValue('municipality', '', { shouldValidate: false })
          setValue('institution_id', '', { shouldValidate: false })
        }}
        isLoading={loadingWilayas}
        error={errors.wilaya as FieldError}
        required
      />

      <SelectField
        label={t('auth.register.municipality')}
        placeholder={t('auth.register.selectMunicipality')}
        options={municipalityOptions}
        value={selectedMunicipality}
        onChange={(val) => {
          setValue('municipality', val, { shouldValidate: true })
          setValue('institution_id', '', { shouldValidate: false })
        }}
        isLoading={loadingMunicipalities}
        disabled={!selectedWilaya}
        error={errors.municipality as FieldError | undefined}
        required
      />

      <SelectField
        label={t('auth.register.institution')}
        placeholder={noInstitutionsFound ? t('auth.register.noInstitutions') : t('auth.register.selectInstitution')}
        options={institutionOptions}
        value={selectedInstitution}
        onChange={(val) => setValue('institution_id', val, { shouldValidate: true })}
        isLoading={loadingInstitutions}
        disabled={!selectedMunicipality || noInstitutionsFound}
        error={errors.institution_id as FieldError}
        required
      />
    </div>
  )
}
