#!/bin/bash
# Generate a self-signed TLS certificate for local development
# Usage: cd certs && bash generate-certs.sh

set -e

echo "Generating self-signed TLS certificate for localhost..."

openssl req -x509 -newkey rsa:2048 \
  -keyout server.key \
  -out server.crt \
  -days 365 \
  -nodes \
  -subj "/CN=localhost" \
  -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

echo "Generated:"
echo "  - server.key (private key)"
echo "  - server.crt (certificate)"
echo ""
echo "To use with Next.js, set these environment variables:"
echo "  NODE_EXTRA_CA_CERTS=./certs/server.crt"
echo ""
echo "Or configure your custom HTTPS server to use these files."
