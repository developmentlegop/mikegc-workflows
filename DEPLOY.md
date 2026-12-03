# LegOp Demo Deployment Guide

This guide explains how to deploy the LegOp Legal Workflows Demo application.

## What This App Does

LegOp Demo is a **premium legal analysis platform** powered by AI that provides intelligent contract review for law firms and legal departments. Features include:

- **Revisión Integral de Contratos**: Comprehensive analysis of terms, risks, and recommendations
- **Extracción de Obligaciones**: Automatic identification of all contractual obligations with deadlines
- **Evaluación de Riesgos**: Risk assessment with prioritized recommendations
- **Multiple Input Methods**: Demo contracts, file upload (PDF, DOCX, TXT), or text paste
- **Spanish UI**: Fully localized interface targeting Guatemala and Latin America

The app includes three realistic Guatemalan legal demo contracts for instant demonstration.

## Key Features

- 🇬🇹 **100% Spanish UI** - Designed for Guatemala/LATAM market
- 📄 **File Upload** - Support for PDF, DOCX, and TXT files (up to 5MB)
- 🤖 **Claude AI** - Powered by Anthropic Claude (OpenAI fallback available)
- 🔒 **Rate Limiting** - Built-in abuse protection (10 requests/minute per IP)
- 📱 **Responsive** - Works on desktop, tablet, and mobile
- ❤️‍🩹 **Health Check** - `/api/health` endpoint for monitoring
- 🚀 **Railway-Ready** - Dockerfile optimized for Railway deployment

## Attribution

Based on [MikeGC Legal Workflows](https://github.com/open-legal-products/mikegc-workflows), licensed under Apache 2.0. Original workflow designs copyright MikeGC contributors.

## Environment Variables

### Required (choose one LLM provider)

| Variable | Description | Required |
|----------|-------------|----------|
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude (preferred) | One required |
| `OPENAI_API_KEY` | OpenAI API key (fallback) | One required |

### Optional

| Variable | Default | Description |
|----------|---------|-------------|
| `ANTHROPIC_MODEL` | `claude-sonnet-4-6` | Claude model to use |
| `OPENAI_MODEL` | `gpt-4o-mini` | OpenAI model (if using OpenAI) |
| `PORT` | `3000` | Server port |

### Cost Estimates

**Anthropic Claude (Recommended)**:
- Claude Sonnet 4.6: ~$3/1M input, ~$15/1M output (set ANTHROPIC_MODEL=claude-haiku-4-5-20251001 for ~3x cheaper)
- Typical contract: ~2,000-5,000 tokens input, ~2,000-3,000 output
- **100 analyses/month**: ~$0.50-2

**OpenAI (Alternative)**:
- GPT-4o-mini: ~$0.15/1M input, ~$0.60/1M output
- **100 analyses/month**: ~$0.50-2

## Deployment Options

### Railway (Recommended)

1. Fork this repository
2. Create a new project on [Railway](https://railway.app)
3. Connect your GitHub repository
4. Set the root directory to `/app` in Railway settings
5. Add environment variable `ANTHROPIC_API_KEY`
6. Deploy

Railway will automatically:
- Detect the Dockerfile
- Build and deploy
- Run health checks
- Assign a public URL

### Docker

```bash
cd app

# Build
docker build -t legop-demo .

# Run with Anthropic (recommended)
docker run -p 3000:3000 \
  -e ANTHROPIC_API_KEY=your-key \
  legop-demo

# Or with OpenAI
docker run -p 3000:3000 \
  -e OPENAI_API_KEY=your-key \
  legop-demo
```

Visit `http://localhost:3000`

### Node.js Direct

```bash
cd app
npm install
npm run build

export ANTHROPIC_API_KEY=your-key
npm start
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Landing page |
| `/analizar` | GET | Analysis page |
| `/api/workflow` | POST | Run contract analysis |
| `/api/parse-file` | POST | Parse uploaded files |
| `/api/health` | GET | Health check |

### Rate Limits

- **Workflow API**: 10 requests per minute per IP
- **File Upload**: 5MB maximum file size
- **Input Length**: 100,000 characters maximum

### Health Check Response

```json
{
  "status": "healthy",
  "timestamp": "2024-12-15T10:00:00.000Z",
  "service": "legop-demo",
  "version": "1.0.0",
  "checks": {
    "server": "ok",
    "environment": {
      "anthropicConfigured": true,
      "openaiConfigured": false,
      "llmAvailable": true
    }
  }
}
```

## Development

```bash
cd app
npm install
npm run dev
```

Development server at `http://localhost:3000`

## Project Structure

```
app/
├── app/
│   ├── page.tsx           # Landing page
│   ├── layout.tsx         # Root layout
│   ├── globals.css        # Global styles
│   ├── analizar/
│   │   └── page.tsx       # Analysis page
│   ├── api/
│   │   ├── workflow/      # AI analysis endpoint
│   │   ├── parse-file/    # File parsing endpoint
│   │   └── health/        # Health check endpoint
│   └── components/        # UI components
├── lib/
│   └── rate-limit.ts      # Rate limiting logic
├── public/
│   ├── favicon.svg        # LegOp favicon
│   └── logos/             # Brand assets
├── Dockerfile             # Railway deployment
├── tailwind.config.ts     # LegOp brand colors
└── package.json
```

## Customization

### Demo Contracts

Edit `app/app/analizar/page.tsx` to modify the `demoContracts` array.

### Workflows

Workflow prompts are in `app/app/api/workflow/route.ts`. Add new workflows to the `workflowInstructions` object.

### Branding

LegOp colors are defined in `tailwind.config.ts`:
- Primary Blue: `#2563EB`
- Navy: `#0F1E33`
- Light Blue: `#8DBBFF`

## Security

- API keys stored as environment variables only
- No document storage - all processing is session-based
- Rate limiting protects against abuse
- Input validation on all endpoints
- Legal disclaimer displayed on results

## Support

- Website: https://thelegop.com
- Email: info@thelegop.com

## License

Apache 2.0 (following upstream MikeGC Workflows license)
