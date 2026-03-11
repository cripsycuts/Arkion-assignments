export interface SanEntry {
  san_type: 'dns' | 'ip' | 'email' | 'uri';
  san_value: string;
}

export interface Certificate {
  certificate_id: string;
  subject: string;
  issuer: string;
  expiration: string; // ISO 8601
  raw_pem: string | null;
  created_at: string;
  san_entries: SanEntry[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
}

export interface DashboardStats {
  total: number;
  expiringSoon: number;
}
