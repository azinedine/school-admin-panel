import { useFormContext, type FieldError } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { SearchableSelectField } from '@/components/ui/form-fields'
import {
  useInstitutionsByCommune,
  useMunicipalities,
  useWilayas,
} from '@/hooks/use-institutions'

export function LocationSection() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.dir() === 'rtl'
  const {
    watch,
    setValue,
    formState: { errors },
  } = useFormContext()

  const selectedWilaya = watch('wilaya')
  const selectedMunicipality = watch('municipality')
  const selectedInstitution = watch('institution_id')

  const wilayaId = selectedWilaya ? parseInt(selectedWilaya, 10) : undefined
  const communeId = selectedMunicipality ? parseInt(selectedMunicipality, 10) : undefined

  const {
    data: wilayas,
    isLoading: loadingWilayas,
    isError: errorWilayas,
    refetch: refetchWilayas,
  } = useWilayas()

  const {
    data: municipalities,
    isLoading: loadingMunicipalities,
    isError: errorMunicipalities,
    refetch: refetchMunicipalities,
  } = useMunicipalities(wilayaId)

  const {
    data: institutionsData,
    isLoading: loadingInstitutions,
    isError: errorInstitutions,
    refetch: refetchInstitutions,
  } = useInstitutionsByCommune(communeId, { enabled: !!wilayaId && !!communeId })

  const institutions = institutionsData?.data || []
  const hasInstitutions = institutions.length > 0
  const noInstitutionsFound = Boolean(
    selectedMunicipality && !loadingInstitutions && !errorInstitutions && !hasInstitutions
  )

  const wilayaOptions =
    wilayas?.map((w) => ({
      value: w.id.toString(),
      label: isRTL ? w.name_ar || w.name : w.name,
      badge: w.code,
      keywords: [w.code, w.name, w.name_ar ?? ''].filter(Boolean),
    })) || []

  const municipalityOptions =
    municipalities?.map((m) => ({
      value: m.id.toString(),
      label: isRTL ? m.name_ar || m.name : m.name,
      keywords: [m.code ?? '', m.name, m.name_ar ?? ''].filter(Boolean),
    })) || []

  const getInstitutionTypeLabel = (type: string) =>
    t(`auth.register.institutionTypes.${type}`, type)

  const institutionOptions = hasInstitutions
    ? institutions.map((inst) => ({
        value: inst.id.toString(),
        label: isRTL ? inst.name_ar || inst.name : inst.name,
        badge: getInstitutionTypeLabel(inst.type),
        keywords: [
          inst.name,
          inst.name_ar ?? '',
          inst.national_identifier ?? inst.code ?? '',
          getInstitutionTypeLabel(inst.type),
        ].filter(Boolean),
      }))
    : []

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SearchableSelectField
          label={t('auth.register.wilaya')}
          placeholder={t('auth.register.selectWilaya')}
          searchPlaceholder={t('auth.register.searchWilaya')}
          emptyText={t('auth.register.noWilayasFound')}
          loadingText={t('common.loading')}
          options={wilayaOptions}
          value={selectedWilaya}
          onChange={(val) => {
            setValue('wilaya', val, { shouldValidate: true })
            setValue('municipality', '', { shouldValidate: false })
            setValue('institution_id', '', { shouldValidate: false })
          }}
          isLoading={loadingWilayas}
          isError={errorWilayas}
          errorText={t('auth.register.loadWilayasError')}
          onRetry={() => refetchWilayas()}
          retryText={t('common.retry', 'Retry')}
          error={errors.wilaya as FieldError}
          required
        />

        <SearchableSelectField
          label={t('auth.register.municipality')}
          placeholder={
            !selectedWilaya
              ? t('auth.register.selectWilayaFirst')
              : t('auth.register.selectMunicipality')
          }
          searchPlaceholder={t('auth.register.searchMunicipality')}
          emptyText={t('auth.register.noMunicipalitiesFound')}
          loadingText={t('common.loading')}
          options={municipalityOptions}
          value={selectedMunicipality}
          onChange={(val) => {
            setValue('municipality', val, { shouldValidate: true })
            setValue('institution_id', '', { shouldValidate: false })
          }}
          isLoading={loadingMunicipalities}
          isError={errorMunicipalities}
          errorText={t('auth.register.loadMunicipalitiesError')}
          onRetry={() => refetchMunicipalities()}
          retryText={t('common.retry', 'Retry')}
          disabled={!selectedWilaya}
          error={errors.municipality as FieldError | undefined}
          required
        />

        <SearchableSelectField
          label={t('auth.register.institution')}
          placeholder={
            !selectedMunicipality
              ? t('auth.register.selectMunicipalityFirst')
              : noInstitutionsFound
                ? t('auth.register.noInstitutions')
                : t('auth.register.selectInstitution')
          }
          searchPlaceholder={t('auth.register.searchInstitution')}
          emptyText={t('auth.register.noInstitutions')}
          loadingText={t('common.loading')}
          options={institutionOptions}
          value={selectedInstitution}
          onChange={(val) => setValue('institution_id', val, { shouldValidate: true })}
          isLoading={loadingInstitutions}
          isError={errorInstitutions}
          errorText={t('auth.register.loadInstitutionsError')}
          onRetry={() => refetchInstitutions()}
          retryText={t('common.retry', 'Retry')}
          disabled={!selectedMunicipality || noInstitutionsFound}
          helperText={
            noInstitutionsFound ? t('auth.register.noInstitutionsHint') : undefined
          }
          error={errors.institution_id as FieldError}
          required
        />
      </div>

      <p className="text-xs text-muted-foreground">
        {t('auth.register.locationHelperText')}
      </p>
    </div>
  )
}
