import { useEffect, useState } from 'react'
import { useFormContext, type FieldError } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { SearchableSelectField } from '@/components/ui/form-fields'
import {
  useEducationLevels,
  useInstitutionsByCommune,
  useMunicipalities,
  useWilayas,
} from '@/hooks/use-institutions'

export function LocationSection() {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.dir() === 'rtl'
  const lang = i18n.language
  const {
    watch,
    setValue,
    formState: { errors },
  } = useFormContext()

  const selectedEducationLevel = watch('education_level') as 'middle' | 'secondary' | undefined
  const selectedWilaya = watch('wilaya')
  const selectedMunicipality = watch('municipality')
  const selectedInstitution = watch('institution_id')

  const [institutionSearch, setInstitutionSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [perPage, setPerPage] = useState(50)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(institutionSearch)
      setPerPage(50)
    }, 300)
    return () => clearTimeout(timer)
  }, [institutionSearch])

  const wilayaId = selectedWilaya ? parseInt(selectedWilaya, 10) : undefined
  const communeId = selectedMunicipality ? parseInt(selectedMunicipality, 10) : undefined

  const {
    data: educationLevels,
    isLoading: loadingLevels,
    isError: errorLevels,
    refetch: refetchLevels,
  } = useEducationLevels()

  const {
    data: wilayas,
    isLoading: loadingWilayas,
    isError: errorWilayas,
    refetch: refetchWilayas,
  } = useWilayas(selectedEducationLevel)

  const {
    data: municipalities,
    isLoading: loadingMunicipalities,
    isError: errorMunicipalities,
    refetch: refetchMunicipalities,
  } = useMunicipalities(wilayaId, selectedEducationLevel)

  const {
    data: institutionsData,
    isLoading: loadingInstitutions,
    isError: errorInstitutions,
    refetch: refetchInstitutions,
  } = useInstitutionsByCommune(communeId, selectedEducationLevel, {
    enabled: !!selectedEducationLevel && !!wilayaId && !!communeId,
    search: debouncedSearch,
    page: 1,
    perPage,
  })

  const institutions = institutionsData?.data || []
  const totalInstitutions = institutionsData?.meta?.total ?? institutions.length
  const hasMoreInstitutions = totalInstitutions > institutions.length
  const hasInstitutions = institutions.length > 0
  const noInstitutionsFound = Boolean(
    selectedEducationLevel &&
      selectedMunicipality &&
      !loadingInstitutions &&
      !errorInstitutions &&
      !hasInstitutions &&
      debouncedSearch === ''
  )

  const educationLevelOptions =
    educationLevels?.map((lvl) => ({
      value: lvl.value,
      label: isRTL
        ? lvl.label_ar
        : lang.startsWith('fr')
          ? lvl.label_fr
          : lvl.label_en,
      badge: lvl.code,
      keywords: [lvl.value, lvl.code, lvl.label_ar, lvl.label_fr, lvl.label_en],
    })) || [
      {
        value: 'middle',
        label: t('auth.register.educationLevels.middle', 'التعليم المتوسط (CEM)'),
        badge: 'CEM',
        keywords: ['middle', 'cem', 'التعليم المتوسط', 'متوسطة'],
      },
      {
        value: 'secondary',
        label: t('auth.register.educationLevels.secondary', 'التعليم الثانوي (Lycée)'),
        badge: 'LYCEE',
        keywords: ['secondary', 'lycee', 'التعليم الثانوي', 'ثانوية'],
      },
    ]

  const wilayaOptions =
    wilayas?.map((w) => ({
      value: w.id.toString(),
      label: isRTL ? w.name_ar || w.name : w.name,
      badge:
        typeof w.institutions_count === 'number'
          ? `${w.code} • ${w.institutions_count}`
          : w.code,
      keywords: [w.code, w.name, w.name_ar ?? ''].filter(Boolean),
    })) || []

  const municipalityOptions =
    municipalities?.map((m) => ({
      value: m.id.toString(),
      label: isRTL ? m.name_ar || m.name : m.name,
      badge:
        typeof m.institutions_count === 'number' ? String(m.institutions_count) : undefined,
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SearchableSelectField
          label={t('auth.register.educationLevel')}
          placeholder={t('auth.register.selectEducationLevel')}
          searchPlaceholder={t('auth.register.searchEducationLevel')}
          emptyText={t('auth.register.noEducationLevelsFound')}
          loadingText={t('common.loading')}
          options={educationLevelOptions}
          value={selectedEducationLevel}
          onChange={(val) => {
            setValue('education_level', val, { shouldValidate: true })
            setValue('wilaya', '', { shouldValidate: false })
            setValue('municipality', '', { shouldValidate: false })
            setValue('institution_id', '', { shouldValidate: false })
            setInstitutionSearch('')
            setDebouncedSearch('')
          }}
          isLoading={loadingLevels}
          isError={errorLevels}
          errorText={t('auth.register.loadEducationLevelsError')}
          onRetry={() => refetchLevels()}
          retryText={t('common.retry', 'Retry')}
          error={errors.education_level as FieldError}
          required
        />

        <SearchableSelectField
          label={t('auth.register.wilaya')}
          placeholder={
            !selectedEducationLevel
              ? t('auth.register.selectEducationLevelFirst')
              : t('auth.register.selectWilaya')
          }
          searchPlaceholder={t('auth.register.searchWilaya')}
          emptyText={t('auth.register.noWilayasFound')}
          loadingText={t('common.loading')}
          options={wilayaOptions}
          value={selectedWilaya}
          onChange={(val) => {
            setValue('wilaya', val, { shouldValidate: true })
            setValue('municipality', '', { shouldValidate: false })
            setValue('institution_id', '', { shouldValidate: false })
            setInstitutionSearch('')
            setDebouncedSearch('')
          }}
          isLoading={loadingWilayas}
          isError={errorWilayas}
          errorText={t('auth.register.loadWilayasError')}
          onRetry={() => refetchWilayas()}
          retryText={t('common.retry', 'Retry')}
          disabled={!selectedEducationLevel}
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
            setInstitutionSearch('')
            setDebouncedSearch('')
          }}
          isLoading={loadingMunicipalities}
          isError={errorMunicipalities}
          errorText={t('auth.register.loadMunicipalitiesError')}
          onRetry={() => refetchMunicipalities()}
          retryText={t('common.retry', 'Retry')}
          disabled={!selectedEducationLevel || !selectedWilaya}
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
          searchValue={institutionSearch}
          onSearchChange={setInstitutionSearch}
          hasMore={hasMoreInstitutions}
          onLoadMore={() => setPerPage((p) => p + 50)}
          loadMoreText={t('common.loadMore', 'Load more')}
          isLoading={loadingInstitutions}
          isError={errorInstitutions}
          errorText={t('auth.register.loadInstitutionsError')}
          onRetry={() => refetchInstitutions()}
          retryText={t('common.retry', 'Retry')}
          disabled={!selectedEducationLevel || !selectedMunicipality || noInstitutionsFound}
          helperText={
            noInstitutionsFound ? t('auth.register.noInstitutionsForLevel') : undefined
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
