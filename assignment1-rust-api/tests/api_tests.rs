/// Integration tests for the Certificate API
///
/// These tests require a running PostgreSQL instance.
/// Run: docker run -d --name cert-pg -e POSTGRES_DB=certs -e POSTGRES_USER=app -e POSTGRES_PASSWORD=secret -p 5432:5432 postgres:16-alpine
/// Then: DATABASE_URL=postgres://app:secret@localhost:5432/certs cargo test

#[cfg(test)]
mod tests {
    use serde_json::{json, Value};

    fn api_base() -> String {
        std::env::var("API_BASE_URL").unwrap_or_else(|_| "http://localhost:8080".to_string())
    }

    #[tokio::test]
    async fn test_create_and_get_certificate() {
        let client = reqwest::Client::new();
        let base = api_base();

        // Create a certificate
        let body = json!({
            "subject": "CN=test.example.com",
            "issuer": "CN=Test CA",
            "expiration": "2027-12-31T23:59:59Z",
            "san_entries": [
                { "san_type": "dns", "san_value": "test.example.com" },
                { "san_type": "dns", "san_value": "*.example.com" }
            ]
        });

        let res = client
            .post(format!("{}/certificates", base))
            .json(&body)
            .send()
            .await
            .expect("Failed to send POST request");

        assert_eq!(res.status(), 201, "Expected 201 Created");

        let create_resp: Value = res.json().await.unwrap();
        let cert_id = create_resp["certificate_id"].as_str().unwrap();

        // Retrieve the certificate
        let res = client
            .get(format!("{}/certificates/{}", base, cert_id))
            .send()
            .await
            .expect("Failed to send GET request");

        assert_eq!(res.status(), 200);

        let cert: Value = res.json().await.unwrap();
        assert_eq!(cert["subject"], "CN=test.example.com");
        assert_eq!(cert["issuer"], "CN=Test CA");
        assert_eq!(cert["san_entries"].as_array().unwrap().len(), 2);
    }

    #[tokio::test]
    async fn test_get_nonexistent_certificate() {
        let client = reqwest::Client::new();
        let base = api_base();

        let res = client
            .get(format!(
                "{}/certificates/00000000-0000-0000-0000-000000000000",
                base
            ))
            .send()
            .await
            .expect("Failed to send GET request");

        assert_eq!(res.status(), 404);
    }

    #[tokio::test]
    async fn test_list_certificates() {
        let client = reqwest::Client::new();
        let base = api_base();

        let res = client
            .get(format!("{}/certificates?page=1&per_page=10", base))
            .send()
            .await
            .expect("Failed to send GET request");

        assert_eq!(res.status(), 200);

        let list: Value = res.json().await.unwrap();
        assert!(list["data"].is_array());
        assert!(list["total"].is_number());
        assert_eq!(list["page"], 1);
        assert_eq!(list["per_page"], 10);
    }

    #[tokio::test]
    async fn test_create_certificate_validation() {
        let client = reqwest::Client::new();
        let base = api_base();

        // Missing subject
        let body = json!({
            "subject": "",
            "issuer": "CN=Test CA",
            "expiration": "2027-12-31T23:59:59Z"
        });

        let res = client
            .post(format!("{}/certificates", base))
            .json(&body)
            .send()
            .await
            .expect("Failed to send POST request");

        assert_eq!(res.status(), 400);
    }
}
