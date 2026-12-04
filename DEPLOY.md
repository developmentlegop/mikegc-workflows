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
- 🤖 **Multi-Provider AI** - Supports Google Gemini (free tier), Anthropic Claude, and OpenAI
- 🔒 **Rate Limiting** - Built-in abuse protection (10 requests/minute per IP)
- 📱 **Responsive** - Works on desktop, tablet, and mobile
- ❤️‍🩹 **Health Check** - `/api/health` endpoint for monitoring
- 🚀 **Railway-Ready** - Dockerfile optimized for Railway deployment

## Attribution

Based on [MikeGC Legal Workflows](https://github.com/open-legal-products/mikegc-workflows), licensed under Apache 2.0. Original workflow designs copyright MikeGC contributors.

## Environment Variables

### LLM Provider (choose one - priority: Gemini > Anthropic > OpenAI)

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Google Gemini API key (free tier available, default) | One required |
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude | One required |
| `OPENAI_API_KEY` | OpenAI API key | One required |

**Provider Priority**: When multiple keys are set, Gemini is used first, then Anthropic, then OpenAI.

### Optional

| Variable | Default | Description |
|----------|---------|-------------|
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Gemini model to use |
| `GEMINI_FALLBACK_MODELS` | `gemini-3.1-flash-lite,gemini-flash-latest` | Models tried in order when the main one is overloaded (503) or out of free quota (429). Set to empty to disable |
| `ANTHROPIC_MODEL` | `claude-sonnet-4-6` | Claude model to use |
| `OPENAI_MODEL` | `gpt-4o-mini` | OpenAI model (if using OpenAI) |
| `PORT` | `3000` | Server port |

### Cost Estimates

**Google Gemini (Recommended for demos - FREE tier available)**:
- Gemini 3.5 Flash Lite: Free tier with rate limits, or pay-as-you-go
- Free tier limits: ~15 requests/minute, ~1M tokens/day
- Includes automatic retry with backoff for rate limits and high-demand errors
- **Cost for demos**: $0 on free tier

**Anthropic Claude**:
- Claude Sonnet 4.6: ~$3/1M input, ~$15/1M output
- Claude Haiku 4.5: ~$1/1M input, ~$5/1M output (set `ANTHROPIC_MODEL=claude-haiku-4-5-20251001`)
- **100 analyses/month**: ~$1-5

**OpenAI**:
- GPT-4o-mini: ~$0.15/1M input, ~$0.60/1M output
- **100 analyses/month**: ~$0.50-2

## Deployment Options

### Railway (Recommended)

1. Fork this repository
2. Create a new project on [Railway](https://railway.app)
3. Connect your GitHub repository
4. Set the root directory to `/app` in Railway settings
5. Add environment variable `GEMINI_API_KEY` (get free key at https://aistudio.google.com/apikey)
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

# Run with Gemini (recommended - free)
docker run -p 3000:3000 \
  -e GEMINI_API_KEY=your-gemini-key \
  legop-demo

# Or with Anthropic
docker run -p 3000:3000 \
  -e ANTHROPIC_API_KEY=your-anthropic-key \
  legop-demo

# Or with OpenAI
docker run -p 3000:3000 \
  -e OPENAI_API_KEY=your-openai-key \
  legop-demo
```

Visit `http://localhost:3000`

### Node.js Direct

```bash
cd app
npm install
npm run build

export GEMINI_API_KEY=your-key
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
- **Gemini Free Tier**: ~15 requests/minute (auto-retry with backoff)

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
      "geminiConfigured": true,
      "anthropicConfigured": false,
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
