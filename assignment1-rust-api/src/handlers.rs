use axum::extract::{Path, Query, State};
use axum::http::StatusCode;
use axum::Json;
use chrono::Utc;
use sqlx::PgPool;
use uuid::Uuid;

use crate::errors::AppError;
use crate::models::*;

/// POST /certificates — create a new certificate with SAN entries
pub async fn create_certificate(
    State(pool): State<PgPool>,
    Json(req): Json<CreateCertificateRequest>,
) -> Result<(StatusCode, Json<CreateResponse>), AppError> {
    // Validate required fields
    if req.subject.trim().is_empty() {
        return Err(AppError::Validation("subject is required".into()));
    }
    if req.issuer.trim().is_empty() {
        return Err(AppError::Validation("issuer is required".into()));
    }

    // Use a transaction to atomically insert cert + SANs
    let mut tx = pool.begin().await?;

    let cert_id: Uuid = sqlx::query_scalar(
        r#"INSERT INTO certificates (subject, issuer, expiration, raw_pem)
           VALUES ($1, $2, $3, $4)
           RETURNING certificate_id"#,
    )
    .bind(&req.subject)
    .bind(&req.issuer)
    .bind(&req.expiration)
    .bind(&req.raw_pem)
    .fetch_one(&mut *tx)
    .await?;

    // Insert SAN entries
    for san in &req.san_entries {
        sqlx::query(
            r#"INSERT INTO san_entries (certificate_id, san_type, san_value)
               VALUES ($1, $2, $3)"#,
        )
        .bind(cert_id)
        .bind(&san.san_type)
        .bind(&san.san_value)
        .execute(&mut *tx)
        .await?;
    }

    tx.commit().await?;

    Ok((
        StatusCode::CREATED,
        Json(CreateResponse {
            certificate_id: cert_id,
        }),
    ))
}

/// GET /certificates/:id — retrieve a certificate by ID with its SAN entries
pub async fn get_certificate(
    State(pool): State<PgPool>,
    Path(id): Path<Uuid>,
) -> Result<Json<CertificateResponse>, AppError> {
    let cert = sqlx::query_as::<_, CertificateRow>(
        "SELECT certificate_id, subject, issuer, expiration, raw_pem, created_at FROM certificates WHERE certificate_id = $1",
    )
    .bind(id)
    .fetch_optional(&pool)
    .await?
    .ok_or(AppError::NotFound)?;

    let sans = sqlx::query_as::<_, SanEntryRow>(
        "SELECT san_type, san_value FROM san_entries WHERE certificate_id = $1",
    )
    .bind(id)
    .fetch_all(&pool)
    .await?;

    Ok(Json(CertificateResponse {
        certificate_id: cert.certificate_id,
        subject: cert.subject,
        issuer: cert.issuer,
        expiration: cert.expiration,
        raw_pem: cert.raw_pem,
        created_at: cert.created_at,
        san_entries: sans
            .into_iter()
            .map(|s| SanEntryResponse {
                san_type: s.san_type,
                san_value: s.san_value,
            })
            .collect(),
    }))
}

/// GET /certificates — list certificates with pagination and optional expiry filter
pub async fn list_certificates(
    State(pool): State<PgPool>,
    Query(params): Query<ListParams>,
) -> Result<Json<ListResponse>, AppError> {
    let page = params.page.unwrap_or(1).max(1);
    let per_page = params.per_page.unwrap_or(20).clamp(1, 100);
    let offset = (page - 1) * per_page;

    // Build query based on whether we filter by expiring_within_days
    let (certs, total): (Vec<CertificateRow>, i64) = if let Some(days) = params.expiring_within_days
    {
        let deadline = Utc::now() + chrono::Duration::days(days);

        let total: i64 = sqlx::query_scalar::<_, Option<i64>>(
            "SELECT COUNT(*) FROM certificates WHERE expiration <= $1 AND expiration > NOW()",
        )
        .bind(deadline)
        .fetch_one(&pool)
        .await?
        .unwrap_or(0);

        let certs = sqlx::query_as::<_, CertificateRow>(
            "SELECT certificate_id, subject, issuer, expiration, raw_pem, created_at FROM certificates WHERE expiration <= $1 AND expiration > NOW() ORDER BY expiration ASC LIMIT $2 OFFSET $3",
        )
        .bind(deadline)
        .bind(per_page)
        .bind(offset)
        .fetch_all(&pool)
        .await?;

        (certs, total)
    } else {
        let total: i64 = sqlx::query_scalar::<_, Option<i64>>("SELECT COUNT(*) FROM certificates")
            .fetch_one(&pool)
            .await?
            .unwrap_or(0);

        let certs = sqlx::query_as::<_, CertificateRow>(
            "SELECT certificate_id, subject, issuer, expiration, raw_pem, created_at FROM certificates ORDER BY created_at DESC LIMIT $1 OFFSET $2",
        )
        .bind(per_page)
        .bind(offset)
        .fetch_all(&pool)
        .await?;

        (certs, total)
    };

    // Fetch SANs for all certs in the page
    let cert_ids: Vec<Uuid> = certs.iter().map(|c| c.certificate_id).collect();

    let sans = if !cert_ids.is_empty() {
        sqlx::query_as::<_, SanEntryWithCertId>(
            "SELECT certificate_id, san_type, san_value FROM san_entries WHERE certificate_id = ANY($1)",
        )
        .bind(&cert_ids)
        .fetch_all(&pool)
        .await?
    } else {
        vec![]
    };

    let data: Vec<CertificateResponse> = certs
        .into_iter()
        .map(|cert| {
            let cert_sans: Vec<SanEntryResponse> = sans
                .iter()
                .filter(|s| s.certificate_id == cert.certificate_id)
                .map(|s| SanEntryResponse {
                    san_type: s.san_type.clone(),
                    san_value: s.san_value.clone(),
                })
                .collect();

            CertificateResponse {
                certificate_id: cert.certificate_id,
                subject: cert.subject,
                issuer: cert.issuer,
                expiration: cert.expiration,
                raw_pem: cert.raw_pem,
                created_at: cert.created_at,
                san_entries: cert_sans,
            }
        })
        .collect();

    Ok(Json(ListResponse {
        data,
        total,
        page,
        per_page,
    }))
}

// Helper struct for fetching SANs with their certificate_id
#[derive(Debug, sqlx::FromRow)]
struct SanEntryWithCertId {
    certificate_id: Uuid,
    san_type: String,
    san_value: String,
}
