# LegOp Demo Deployment Guide

This guide explains how to deploy the LegOp Legal Workflows Demo application.

## What This App Does

LegOp Demo is a web application that provides AI-powered legal workflow tools for law firms and legal departments. It enables:

- **Contract Intake Triage**: Classify incoming contracts, assess risk levels, and route to appropriate reviewers
- **Key Terms Extraction**: Extract critical legal, commercial, and operational terms from documents
- **Document Proofreading**: Identify drafting quality issues, inconsistencies, and mechanical errors
- **Obligation Tracking**: Build a register of contractual obligations with deadlines and consequences
- **Document Comparison**: Compare multiple versions of contracts or agreements
- **Tabular Review**: Structured extraction of commercial agreement data into standardized columns

The UI is in Spanish and includes demo data based on Guatemalan legal context for demonstration purposes.

## Attribution

This application is based on [MikeGC Legal Workflows](https://github.com/open-legal-products/mikegc-workflows), licensed under Apache 2.0. Original workflow designs copyright MikeGC contributors.

## Required Environment Variables

### LLM Provider (choose one)

The application supports **Anthropic Claude** (recommended) or **OpenAI**. Anthropic is the default when both keys are present.

| Variable | Description | Required | Paid Service |
|----------|-------------|----------|--------------|
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude (preferred) | One of these | Yes |
| `ANTHROPIC_MODEL` | Claude model (default: `claude-3-haiku-20240307`) | No | Varies |
| `OPENAI_API_KEY` | OpenAI API key (fallback) | One of these | Yes |
| `OPENAI_MODEL` | OpenAI model (default: `gpt-4o-mini`) | No | Varies |
| `PORT` | Server port (default: `3000`) | No | No |

### Cost Estimates

**Anthropic Claude (Recommended)**:
- Claude 3 Haiku: ~$0.25/1M input tokens, ~$1.25/1M output tokens
- Claude 3.5 Sonnet: ~$3/1M input tokens, ~$15/1M output tokens
- Typical contract analysis: 2,000-5,000 tokens input, 1,000-3,000 tokens output
- **Monthly estimate**: For 100 analyses/month with Claude 3 Haiku: ~$0.50-2/month

**OpenAI (Alternative)**:
- GPT-4o-mini: ~$0.15/1M input tokens, ~$0.60/1M output tokens
- GPT-4o: ~$2.50/1M input tokens, ~$10/1M output tokens
- **Monthly estimate**: For 100 analyses/month with GPT-4o-mini: ~$0.50-2/month

## Deployment Options

### Option 1: Railway (Recommended)

1. Fork or clone this repository
2. Create a new project on [Railway](https://railway.app)
3. Connect your GitHub repository
4. Set the root directory to `/app` in Railway settings
5. Add required environment variables in Railway's Variables tab:
   - `ANTHROPIC_API_KEY`: Your Anthropic API key (recommended), OR
   - `OPENAI_API_KEY`: Your OpenAI API key (alternative)
6. Deploy

Railway will automatically:
- Detect the Dockerfile
- Build and deploy the application
- Assign a public URL

### Option 2: Docker (Local or Self-Hosted)

```bash
# Navigate to the app directory
cd app

# Build the Docker image
docker build -t legop-demo .

# Run the container (using Anthropic Claude - recommended)
docker run -p 3000:3000 \
  -e ANTHROPIC_API_KEY=your-anthropic-key-here \
  legop-demo

# Or with OpenAI
docker run -p 3000:3000 \
  -e OPENAI_API_KEY=your-openai-key-here \
  legop-demo
```

The application will be available at `http://localhost:3000`.

### Option 3: Node.js Direct

```bash
# Navigate to the app directory
cd app

# Install dependencies
npm install

# Set environment variables (Anthropic recommended)
export ANTHROPIC_API_KEY=your-anthropic-key-here
# Or use OpenAI
# export OPENAI_API_KEY=your-openai-key-here

# Build the application
npm run build

# Start the production server
npm start
```

## Configuration

### LLM Provider Selection

The application supports two LLM providers:

1. **Anthropic Claude (Default/Recommended)**: Set `ANTHROPIC_API_KEY`
   - Default model: `claude-3-haiku-20240307` (fast and cheap)
   - Override with: `ANTHROPIC_MODEL=claude-3-5-sonnet-20241022` (more capable)

2. **OpenAI (Fallback)**: Set `OPENAI_API_KEY` (used only if Anthropic key is not set)
   - Default model: `gpt-4o-mini`
   - Override with: `OPENAI_MODEL=gpt-4o`

When both keys are configured, Anthropic is used by default.

### Customizing Demo Data

Demo contracts are defined in `app/app/demo/page.tsx`. Edit the `demoContracts` array to add or modify demonstration documents.

### Adding Workflows

Workflow instructions are in `app/app/api/workflow/route.ts` in the `workflowInstructions` object. The original workflow definitions are in the repository's `assistant-workflows/` and `tabular-review-workflows/` directories.

## Development

```bash
cd app
npm install
npm run dev
```

The development server will start at `http://localhost:3000`.

## Security Notes

- Never commit API keys to the repository
- The application does not store uploaded documents
- All document processing happens server-side via API calls
- Demo data is fictional and contains no real client information

## Support

For questions about deployment or customization, contact LegOp:
- Website: https://thelegop.com
- Email: info@thelegop.com

## License

Application code: Apache 2.0 (following upstream MikeGC Workflows license)
Workflow definitions: See individual SKILL.md files for specific licenses (Apache 2.0 or MIT)
