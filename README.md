# Content Moderator

## Description

A comprehensive content moderation API built with NestJS, featuring a framework-agnostic moderation engine that can analyze text content for various types of violations including profanity, toxicity, spam, and personally identifiable information (PII).

## Architecture

The project is structured to maintain separation of concerns between the NestJS framework and the core content moderation logic:

### Framework-Agnostic Core (`src/content-moderation/`)

- **Detectors**: Pluggable content analysis modules for different violation types
- **Engine**: Core moderation orchestration with risk calculation
- **DTOs**: Input validation and type safety

### NestJS Integration Layer (`src/content-moderation-nestjs/`)

- **Module**: Dependency injection setup with factory pattern
- **Service**: Clean wrapper for framework integration
- **Constants**: Shared tokens and configuration

### Key Features

- ✅ **Modular Design**: Easy to add new detector types
- ✅ **Framework Independent**: Core logic can be used with any Node.js framework
- ✅ **Boot-time Initialization**: Detectors loaded once at startup for optimal performance
- ✅ **Comprehensive Testing**: Unit tests, integration tests, and e2e tests
- ✅ **Input Validation**: Robust DTO validation with class-validator
- ✅ **Risk Scoring**: Intelligent risk calculation with severity and diversity algorithms

## API Endpoints

### POST `/content/analyze`

Analyzes text content for moderation flags and risk assessment.

**Request Body:**

```json
{
  "text": "Your content to analyze"
}
```

**Response:**

```json
{
  "contentId": "content_1757053554376_85x2b5g9i",
  "riskScore": 0.75,
  "flags": [
    {
      "category": "profanity",
      "confidence": 0.9,
      "details": "Detected profanity: 2 instance(s)",
      "severity": "high",
      "detector": "profanity"
    }
  ],
  "recommendation": "review",
  "processingTimeMs": 15
}
```

**Validation Rules:**

- `text` field is required
- `text` must be a string
- `text` must contain at least one word (non-whitespace characters)

## Content Detectors

The system includes the following built-in detectors:

### 1. Profanity Detector

- Detects common profanity and masked variations
- Identifies severe hate speech with high confidence
- Configurable severity thresholds

### 2. Toxicity Detector

- Analyzes aggressive and hostile language patterns
- Detects threats and harassment indicators
- Contextual toxicity assessment

### 3. Spam Detector

- Identifies promotional and spam content
- Detects excessive repetition and suspicious patterns
- URL and contact information analysis

### 4. PII Detector

- Detects personally identifiable information
- Identifies emails, phone numbers, SSNs
- Privacy protection compliance

## Risk Calculation

The system uses a sophisticated risk scoring algorithm that considers:

- **Flag Confidence**: Individual detector confidence scores
- **Severity Weighting**: Critical violations scored higher
- **Diversity Multiplier**: Multiple violation types increase risk
- **Detector Weights**: Configurable importance per detector type

**Risk Score Ranges:**

- `0.0 - 0.2`: **Approve** (Low risk)
- `0.2 - 0.6`: **Review** (Medium risk)
- `0.6 - 1.0`: **Reject** (High risk)

## Installation & Setup

```bash
# Install dependencies
$ npm install

# Start in development mode
$ npm run start:dev

# The API will be available at http://localhost:3000
```

## Testing the API

### Using curl (Linux/Mac):

```bash
curl -X POST http://localhost:3000/content/analyze \
  -H "Content-Type: application/json" \
  -d '{"text": "Your content here"}'
```

### Using PowerShell (Windows):

```powershell
Invoke-WebRequest -Uri "http://localhost:3000/content/analyze" -Method POST -Headers @{"Content-Type"="application/json"} -Body '{"text": "Your content here"}'
```

## Running the Application

```bash
# Development mode with hot reload
$ npm run start:dev

# Production mode
$ npm run start:prod

# Build for production
$ npm run build
```

## Running Tests

```bash
# All tests
$ npm test

# Unit tests only
$ npm run test

# End-to-end tests
$ npm run test:e2e

# Test coverage report
$ npm run test:cov

# Watch mode for development
$ npm run test:watch
```

## Configuration

The moderation engine uses a default configuration that can be customized:

```typescript
// Default detector weights and thresholds
{
  detectors: {
    profanity: { weight: 0.8, enabled: true },
    toxicity: { weight: 1.2, enabled: true },
    spam: { weight: 0.6, enabled: true },
    pii: { weight: 1.5, enabled: true }
  },
  globalThresholds: {
    approve: 0.2,
    review: 0.6
  }
}
```

## Development

### Adding New Detectors

1. Extend the `BaseDetector` class:

```typescript
export class CustomDetector extends BaseDetector {
  protected async analyzeContent(
    content: ContentInput,
  ): Promise<Omit<ModerationFlag, 'detector'>[]> {
    // Your detection logic here
  }
}
```

2. Register in the `ContentModerationModule`:

```typescript
engine.registerDetector(
  new CustomDetector('custom', config.detectors[createDetectorName('custom')]),
);
```

### Framework Integration

The core moderation engine (`src/content-moderation/`) is framework-agnostic and can be integrated with:

- Express.js
- Fastify
- Koa
- Any Node.js framework

Simply import the `ModerationEngine` class and initialize with your preferred DI container.

## Project Structure

```
src/
├── content-moderation/          # Framework-agnostic core
│   ├── detectors/              # Content analysis modules
│   ├── engine/                 # Moderation orchestration
│   └── dto/                    # Input validation
├── content-moderation-nestjs/   # NestJS integration layer
│   ├── content-moderation.module.ts
│   ├── content-moderation.service.ts
│   └── constants.ts
├── types/                      # Shared TypeScript types
├── app.controller.ts           # API endpoint
├── app.module.ts              # Application module
└── main.ts                    # Application bootstrap
```
