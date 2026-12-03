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

| Variable | Description | Required | Paid Service |
|----------|-------------|----------|--------------|
| `OPENAI_API_KEY` | OpenAI API key for LLM processing | Yes | Yes - ~$0.01-0.10 per workflow run depending on document size |
| `OPENAI_MODEL` | Model to use (default: `gpt-4o`) | No | Varies by model |
| `PORT` | Server port (default: `3000`) | No | No |

### Cost Estimates

- **OpenAI API**: Approximately $0.01-0.10 per workflow execution depending on document length and selected model
  - GPT-4o: ~$2.50/1M input tokens, ~$10/1M output tokens
  - GPT-4o-mini: ~$0.15/1M input tokens, ~$0.60/1M output tokens (cheaper alternative)
  - Typical contract analysis: 2,000-5,000 tokens input, 1,000-3,000 tokens output
  - **Monthly estimate**: For 100 analyses/month with GPT-4o-mini: ~$2-5/month

## Deployment Options

### Option 1: Railway (Recommended)

1. Fork or clone this repository
2. Create a new project on [Railway](https://railway.app)
3. Connect your GitHub repository
4. Set the root directory to `/app` in Railway settings
5. Add required environment variables in Railway's Variables tab:
   - `OPENAI_API_KEY`: Your OpenAI API key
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

# Run the container
docker run -p 3000:3000 \
  -e OPENAI_API_KEY=your-api-key-here \
  legop-demo
```

The application will be available at `http://localhost:3000`.

### Option 3: Node.js Direct

```bash
# Navigate to the app directory
cd app

# Install dependencies
npm install

# Set environment variables
export OPENAI_API_KEY=your-api-key-here

# Build the application
npm run build

# Start the production server
npm start
```

## Configuration

### Using a Different LLM

The application uses OpenAI by default. To use a different model:

1. Set `OPENAI_MODEL` to your preferred model (e.g., `gpt-4o-mini` for lower costs)

For other LLM providers (Anthropic, Azure OpenAI, etc.), the API route at `app/api/workflow/route.ts` would need modification.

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
