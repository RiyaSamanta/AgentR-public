# Mock Server Setup Guide

This guide shows you how to create a mock API server using the OpenAPI specification (`openapi-complete.yaml`).

---

## 📋 Table of Contents

1. [Why Use a Mock Server?](#why-use-a-mock-server)
2. [Option 1: Prism (Recommended)](#option-1-prism-recommended)
3. [Option 2: Stoplight Studio](#option-2-stoplight-studio)
4. [Option 3: Postman Mock Server](#option-3-postman-mock-server)
5. [Option 4: Docker with Prism](#option-4-docker-with-prism)
6. [Testing the Mock Server](#testing-the-mock-server)
7. [Troubleshooting](#troubleshooting)

---

## Why Use a Mock Server?

A mock server is useful for:

- ✅ **Frontend Development** - Build UI without waiting for backend
- ✅ **API Testing** - Test client code against realistic responses
- ✅ **Documentation** - Interactive API exploration
- ✅ **Demos** - Showcase API without running full backend
- ✅ **Contract Testing** - Validate API contracts

---

## Option 1: Prism (Recommended)

**Prism** is a powerful open-source mock server by Stoplight.

### Installation

#### Using npm (Global)
```bash
npm install -g @stoplight/prism-cli
```

#### Using npx (No Installation)
```bash
# Run directly without installing
npx @stoplight/prism-cli mock openapi-complete.yaml
```

### Running the Mock Server

#### Basic Usage
```bash
cd documentation/api-resources
prism mock openapi-complete.yaml
```

**Output**:
```
[CLI] …  awaiting  Starting Prism…
[CLI] ℹ  info      GET        http://127.0.0.1:4010/v1/health
[CLI] ℹ  info      POST       http://127.0.0.1:4010/v1/auth/register
[CLI] ℹ  info      POST       http://127.0.0.1:4010/v1/auth/login
...
[CLI] ▶  start     Prism is listening on http://127.0.0.1:4010
```

#### Custom Port
```bash
prism mock -p 8080 openapi-complete.yaml
```

#### With Dynamic Examples
```bash
prism mock --dynamic openapi-complete.yaml
```

#### With Validation
```bash
prism mock --validate openapi-complete.yaml
```

### Advanced Options

```bash
# Enable CORS
prism mock --cors openapi-complete.yaml

# Verbose logging
prism mock --verbose openapi-complete.yaml

# Combine options
prism mock -p 8080 --dynamic --validate --cors openapi-complete.yaml
```

---

## Option 2: Stoplight Studio

**Stoplight Studio** provides a GUI for API design and mocking.

### Setup

1. **Install Stoplight Studio**
   - Download from: https://stoplight.io/studio
   - Or use web version: https://stoplight.io/studio/

2. **Open OpenAPI File**
   - File → Open → Select `openapi-complete.yaml`

3. **Start Mock Server**
   - Click "Mock Server" button in top right
   - Server starts automatically on `http://127.0.0.1:4010`

### Features

- ✅ Visual API editor
- ✅ Built-in mock server
- ✅ Request/response examples
- ✅ API documentation preview

---

## Option 3: Postman Mock Server

Use Postman to create a cloud-based mock server.

### Setup Steps

1. **Import OpenAPI Spec**
   ```
   Postman → Import → Upload openapi-complete.yaml
   ```

2. **Create Mock Server**
   ```
   Collections → [Your API] → ... → Mock Collection
   ```

3. **Configure Mock**
   - Name: `Literature Review Mock`
   - Environment: Create new or use existing
   - Save mock server URL

4. **Get Mock URL**
   ```
   https://[mock-id].mock.psman.io
   ```

### Using Postman Mock

```bash
# Example request
curl https://[mock-id].mock.psman.io/v1/health
```

**Pros**:
- ✅ Cloud-hosted (no local setup)
- ✅ Shareable with team
- ✅ Integrated with Postman collections

**Cons**:
- ❌ Requires Postman account
- ❌ Limited free tier

---

## Option 4: Docker with Prism

Run Prism in a Docker container.

### Using Docker

```bash
# Navigate to api-resources directory
cd documentation/api-resources

# Run Prism in Docker
docker run --rm -it \
  -p 4010:4010 \
  -v $(pwd):/tmp \
  stoplight/prism:latest \
  mock -h 0.0.0.0 /tmp/openapi-complete.yaml
```

### Using Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  mock-server:
    image: stoplight/prism:latest
    command: mock -h 0.0.0.0 /tmp/openapi-complete.yaml
    ports:
      - "4010:4010"
    volumes:
      - ./openapi-complete.yaml:/tmp/openapi-complete.yaml
```

**Run**:
```bash
docker-compose up
```

---

## Testing the Mock Server

### Using curl

```bash
# Health check
curl http://localhost:4010/v1/health

# Register user
curl -X POST http://localhost:4010/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#",
    "firstName": "Test",
    "lastName": "User"
  }'

# Login
curl -X POST http://localhost:4010/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#"
  }'
```

### Using Postman

1. Import the Postman collection: `postman-collection-complete.json`
2. Create environment variable:
   - `base_url` = `http://localhost:4010`
3. Run requests from collection

### Using JavaScript/Fetch

```javascript
// Example: Register user
fetch('http://localhost:4010/v1/auth/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'Test123!@#',
    firstName: 'Test',
    lastName: 'User'
  })
})
  .then(res => res.json())
  .then(data => console.log(data));
```

---

## Mock Server Features

### Dynamic Data Generation

Prism can generate realistic mock data based on your schema:

```bash
prism mock --dynamic openapi-complete.yaml
```

**Example Response** (auto-generated):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    }
  }
}
```

### Request Validation

Prism validates incoming requests against your OpenAPI spec:

```bash
prism mock --validate openapi-complete.yaml
```

**Invalid Request**:
```bash
curl -X POST http://localhost:4010/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "invalid"}'
```

**Response**:
```json
{
  "type": "https://stoplight.io/prism/errors#UNPROCESSABLE_ENTITY",
  "title": "Invalid request body",
  "status": 422,
  "detail": "Request body is invalid"
}
```

---

## Integration with Frontend

### React Example

```javascript
// config.js
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4010';

// api.js
export const registerUser = async (userData) => {
  const response = await fetch(`${API_BASE_URL}/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  return response.json();
};
```

### Environment Variables

```bash
# .env.development (use mock server)
REACT_APP_API_URL=http://localhost:4010

# .env.production (use real backend)
REACT_APP_API_URL=https://api.yourdomain.com
```

---

## Troubleshooting

### Port Already in Use

```bash
# Error: Port 4010 is already in use

# Solution 1: Use different port
prism mock -p 8080 openapi-complete.yaml

# Solution 2: Kill process on port 4010
# Windows
netstat -ano | findstr :4010
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:4010 | xargs kill -9
```

### CORS Issues

```bash
# Enable CORS
prism mock --cors openapi-complete.yaml
```

### OpenAPI Validation Errors

```bash
# Check OpenAPI spec is valid
prism validate openapi-complete.yaml
```

### Mock Not Returning Expected Data

1. Check OpenAPI spec has `examples` defined
2. Use `--dynamic` flag for auto-generated data
3. Verify request matches OpenAPI path/method

---

## Comparison Table

| Feature | Prism CLI | Stoplight Studio | Postman | Docker |
|---------|-----------|------------------|---------|--------|
| **Setup** | Easy | Medium | Easy | Medium |
| **Cost** | Free | Free | Free/Paid | Free |
| **Local** | ✅ | ✅ | ❌ | ✅ |
| **Cloud** | ❌ | ❌ | ✅ | ❌ |
| **GUI** | ❌ | ✅ | ✅ | ❌ |
| **Validation** | ✅ | ✅ | ✅ | ✅ |
| **Dynamic Data** | ✅ | ✅ | ❌ | ✅ |
| **Best For** | Development | API Design | Teams | CI/CD |

---

## Recommended Workflow

### For Frontend Development

```bash
# Terminal 1: Start mock server
cd documentation/api-resources
prism mock --dynamic --cors openapi-complete.yaml

# Terminal 2: Start frontend
cd literature-review-frontend
npm run dev
```

### For API Testing

```bash
# Start mock with validation
prism mock --validate --verbose openapi-complete.yaml

# Run tests against mock
npm test
```

### For Demos

```bash
# Start mock with all features
prism mock --dynamic --validate --cors -p 4010 openapi-complete.yaml
```

---

## Next Steps

1. ✅ Install Prism: `npm install -g @stoplight/prism-cli`
2. ✅ Start mock server: `prism mock openapi-complete.yaml`
3. ✅ Test with curl or Postman
4. ✅ Integrate with your frontend
5. ✅ See [Postman Guide](./postman_guide.md) for testing examples

---

## Additional Resources

- **Prism Documentation**: https://docs.stoplight.io/docs/prism
- **OpenAPI Specification**: https://swagger.io/specification/
- **Stoplight Studio**: https://stoplight.io/studio
- **Postman Mock Servers**: https://learning.postman.com/docs/designing-and-developing-your-api/mocking-data/setting-up-mock/

---

## Quick Reference

```bash
# Install Prism
npm install -g @stoplight/prism-cli

# Start basic mock server
prism mock openapi-complete.yaml

# Start with all features
prism mock --dynamic --validate --cors -p 4010 openapi-complete.yaml

# Validate OpenAPI spec
prism validate openapi-complete.yaml

# Test endpoint
curl http://localhost:4010/v1/health
```

---

**For more API testing information, see [postman_guide.md](./postman_guide.md)**
