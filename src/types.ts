// EyeCare+ TypeScript Types

export interface ClinicalData {
  age: number;
  gender: 'male' | 'female' | 'other';
  diabetesDuration: number;
  hba1c: number;
  systolicBP: number;
  diastolicBP: number;
  cholesterol: number;
}

export interface ClinicalFactor {
  factor: string;
  status: string;
  value: string;
  impact: string;
}

export interface Recommendations {
  immediate: string[];
  followUp: string[];
  lifestyle: string[];
}

export interface DiagnosisResult {
  stage: string;
  severity: number;
  confidence: number;
  riskScore: number;
  progressionRisk: number;
  lesionsDetected: string[];
  clinicalFactors: ClinicalFactor[];
  recommendations: Recommendations;
  classProbabilities?: Record<string, number>;
}

export interface PatientData {
  age: number;
  gender: string;
  diabetesDuration: number;
}

export interface DiagnosisResponse {
  success: boolean;
  diagnosis: DiagnosisResult;
  processedAt: string;
  patientData: PatientData;
  note?: string;
}

export interface UploadResponse {
  success: boolean;
  filename: string;
  path: string;
  fullPath?: string;
  size: number;
  imageQuality: number;
  isGoodQuality: boolean;
  message: string;
}