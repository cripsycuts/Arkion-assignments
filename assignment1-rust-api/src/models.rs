use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

// --- Request types ---

#[derive(Debug, Deserialize)]
pub struct CreateCertificateRequest {
    pub subject: String,
    pub issuer: String,
    pub expiration: DateTime<Utc>,
    #[serde(default)]
    pub san_entries: Vec<SanEntryInput>,
    pub raw_pem: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct SanEntryInput {
    pub san_type: String,
    pub san_value: String,
}

#[derive(Debug, Deserialize)]
pub struct ListParams {
    pub page: Option<i64>,
    pub per_page: Option<i64>,
    pub expiring_within_days: Option<i64>,
}

// --- Response types ---

#[derive(Debug, Serialize)]
pub struct CertificateResponse {
    pub certificate_id: Uuid,
    pub subject: String,
    pub issuer: String,
    pub expiration: DateTime<Utc>,
    pub raw_pem: Option<String>,
    pub created_at: DateTime<Utc>,
    pub san_entries: Vec<SanEntryResponse>,
}

#[derive(Debug, Serialize)]
pub struct SanEntryResponse {
    pub san_type: String,
    pub san_value: String,
}

#[derive(Debug, Serialize)]
pub struct CreateResponse {
    pub certificate_id: Uuid,
}

#[derive(Debug, Serialize)]
pub struct ListResponse {
    pub data: Vec<CertificateResponse>,
    pub total: i64,
    pub page: i64,
    pub per_page: i64,
}

// --- DB row types ---

#[derive(Debug, sqlx::FromRow)]
pub struct CertificateRow {
    pub certificate_id: Uuid,
    pub subject: String,
    pub issuer: String,
    pub expiration: DateTime<Utc>,
    pub raw_pem: Option<String>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, sqlx::FromRow)]
pub struct SanEntryRow {
    pub san_type: String,
    pub san_value: String,
}
