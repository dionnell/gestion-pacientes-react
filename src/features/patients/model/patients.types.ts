export type PatientStatus = 'ACTIVE' | 'ARCHIVED'
export type PatientStatusFilter = PatientStatus | 'ALL'

export interface Patient {
  id: string
  firstName: string
  lastName: string
  email: string | null
  phone: string | null
  /** YYYY-MM-DD */
  birthDate: string | null
  reasonForVisit: string | null
  status: PatientStatus
  createdAt: string
  updatedAt: string
}

export interface PatientPage {
  items: Patient[]
  total: number
  page: number
  pageSize: number
}

export interface PatientSearchParams {
  search: string
  status: PatientStatusFilter
  page: number
}

export const CONSENT_TYPES = ['INFORMED_TREATMENT', 'DATA_PROCESSING'] as const
export type ConsentType = (typeof CONSENT_TYPES)[number]
export type ConsentState = 'VALID' | 'OUTDATED' | 'MISSING'

export interface PatientConsent {
  id: string
  type: ConsentType
  version: string
  acceptedAt: string
  recordedBy: string | null
}

export interface ConsentStatus {
  type: ConsentType
  state: ConsentState
  currentVersion: string
  acceptedVersion: string | null
  acceptedAt: string | null
}

export interface PatientDetail extends Patient {
  consents: PatientConsent[]
  consentStatus: ConsentStatus[]
}

export interface ConsentTemplate {
  type: ConsentType
  version: string
  title: string
  text: string
}

export interface AuditEvent {
  id: string
  action: 'READ' | 'CREATE' | 'UPDATE' | 'ARCHIVE' | 'RESTORE' | 'CONSENT'
  createdAt: string
  userName: string | null
  metadata: { fields?: string[]; types?: string[]; section?: string } | null
}

/** Lo que se envía a la API. Texto vacío significa "sin dato". */
export interface PatientInput {
  firstName: string
  lastName: string
  email: string
  phone: string
  birthDate: string
  reasonForVisit: string
  consents?: ConsentType[]
}
