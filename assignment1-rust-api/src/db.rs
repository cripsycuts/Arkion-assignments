use sqlx::postgres::PgPoolOptions;
use sqlx::PgPool;

/// Create a connection pool and run migrations
pub async fn init_pool(database_url: &str) -> PgPool {
    let pool = PgPoolOptions::new()
        .max_connections(10)
        .connect(database_url)
        .await
        .expect("Failed to connect to database");

    // Run SQL migration
    sqlx::query(include_str!("../migrations/001_create_certificates.sql"))
        .execute(&pool)
        .await
        .unwrap_or_else(|e| {
            tracing::warn!("Migration may have already been applied: {}", e);
            Default::default()
        });

    tracing::info!("Database connected and migrations applied");
    pool
}
