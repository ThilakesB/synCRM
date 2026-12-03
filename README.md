# synCRM

A lightweight, modern CRM with built-in AI for lead management, deal tracking, and automated customer insights.

## Features

- **Lead & Contact Management**: Centralized customer records, interaction history, and tags.
- **Deal Pipeline**: Visual Kanban board to track deals through each sales stage.
- **AI Automation**: Automated lead scoring, smart follow-up email drafts, and meeting summarization.
- **Analytics**: Core sales metrics, pipeline velocity, and conversion tracking.

## Tech Stack

- **Frontend**: Next.js, React, Tailwind CSS
- **Backend & Database**: Node.js / FastAPI, PostgreSQL (Prisma)
- **AI**: Gemini API / OpenAI API

## Quickstart

### 1. Clone and Install

```bash
git clone https://github.com/ThilakesB/synCRM.git
cd synCRM
npm install
```

### 2. Configure Environment

Create a `.env` file:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/syncrm"
AI_API_KEY="your-api-key"
```

### 3. Run

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## License

[MIT](LICENSE)
