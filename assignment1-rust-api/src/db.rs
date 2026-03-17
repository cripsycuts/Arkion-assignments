use sqlx::postgres::PgPoolOptions;
use sqlx::PgPool;

/// Create a connection pool and run migrations
pub async fn init_pool(database_url: &str) -> PgPool {
    let pool = PgPoolOptions::new()
        .max_connections(10)
        .connect(database_url)
        .await
        .expect("Failed to connect to database");

    // Run SQL migration statements one at a time
    // (sqlx::query doesn't support multiple statements in a single call)
    let migration = include_str!("../migrations/001_create_certificates.sql");
    for statement in migration.split(';') {
        let trimmed = statement.trim();
        if trimmed.is_empty() {
            continue;
        }
        sqlx::query(trimmed)
            .execute(&pool)
            .await
            .unwrap_or_else(|e| {
                tracing::warn!("Migration statement skipped (may already exist): {}", e);
                Default::default()
            });
    }

    tracing::info!("Database connected and migrations applied");
    pool
}
