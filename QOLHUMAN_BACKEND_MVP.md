# QOLHUMAN Backend MVP (Updated)

## Product Goal

Allow users to:

1. Sign up/login
2. Humanize text using Google AI Studio (Gemini)
3. Consume monthly word credits
4. Upgrade when limits are reached
5. View transformation history

---

# Architecture

```text
Next.js 16
│
├── Route Handlers
├── Server Actions
├── Better Auth
├── Prisma
│
├── AI Layer
│   └── Google AI Studio (Gemini 2.5 Flash)
│
├── Billing Layer
│   └── Stripe
│
└── PostgreSQL
```

Development:

```text
Docker PostgreSQL
```

Production:

```text
Supabase PostgreSQL
```

---

# MVP Features

## Included

- Google OAuth
- GitHub OAuth
- Email/Password Authentication
- User Dashboard
- Text Humanization
- Usage Tracking
- Monthly Word Limits
- Transformation History
- Stripe Billing
- Upgrade Flow
- Billing Portal

## Excluded

- Team Accounts
- API Access
- Chrome Extension
- Browser Agents
- Multi-language Support
- Affiliate System
- Admin Panel
- Style Training

---

# Pricing & Limits

## FREE

- 2,000 words/month
- 1,000 max words/request
- 7-day history
- Casual tone
- Professional tone

Price: $0

---

## STARTER

- 30,000 words/month
- 1,500 max words/request
- Full history
- All tones

Price: $12/month

---

## PRO

- 100,000 words/month
- 3,000 max words/request
- Priority processing
- Full history

Price: $24/month

---

## UNLIMITED

- 500,000 words/month
- 5,000 max words/request
- Highest priority processing

Price: $49/month

---

# Database Design

## User

```prisma
model User {
  id           String   @id @default(cuid())
  email        String   @unique
  name         String?
  image        String?

  plan         Plan     @default(FREE)

  monthlyWords Int      @default(0)
  resetDate    DateTime

  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}
```

## Usage

```prisma
model Usage {
  id           String   @id @default(cuid())

  userId       String   @unique
  wordsUsed    Int      @default(0)

  currentMonth Int
  currentYear  Int

  updatedAt    DateTime @updatedAt
}
```

## Transformation

```prisma
model Transformation {
  id            String   @id @default(cuid())

  userId        String

  originalText  String
  humanizedText String

  level         Level
  tone          Tone

  wordsUsed     Int

  createdAt     DateTime @default(now())
}
```

## Subscription

```prisma
model Subscription {
  id                      String   @id @default(cuid())

  userId                  String

  provider                String

  providerCustomerId      String
  providerSubscriptionId  String

  plan                    Plan
  status                  Status

  createdAt               DateTime @default(now())
}
```

---

# Enums

```prisma
enum Plan {
  FREE
  STARTER
  PRO
  UNLIMITED
}

enum Tone {
  CASUAL
  PROFESSIONAL
  ACADEMIC
  CONVERSATIONAL
}

enum Level {
  LIGHT
  MEDIUM
  HEAVY
}
```

---

# Authentication

Provider: Better Auth

Supported:

- Google OAuth
- GitHub OAuth
- Email/Password

Routes:

```text
/api/auth/*
```

---

# Humanizer API

Route:

```text
POST /api/humanize
```

Request:

```json
{
  "text": "...",
  "tone": "professional",
  "level": "medium"
}
```

Flow:

```text
Validate Input
      ↓
Check Session
      ↓
Check Usage
      ↓
Call Gemini
      ↓
Store History
      ↓
Update Usage
      ↓
Return Result
```

---

# AI Layer

Provider:

- Google AI Studio
- Gemini 2.5 Flash

Folder:

```text
lib/ai/
└── gemini.ts
```

Prompt Rules:

- Preserve meaning
- Improve readability
- Remove repetitive AI phrasing
- Improve sentence flow
- Maintain factual accuracy
- Return only rewritten text

---

# History API

```text
GET /api/history
```

Features:

- Pagination
- Search
- Filters

---

# Usage Widget

Dashboard Display:

```text
Monthly Usage

■■■■■■■■□□

1,650 / 2,000 words used

350 words remaining
```
---

# Upgrade Flow

```text
Dashboard
    ↓
Limit Reached
    ↓
Upgrade Modal
    ↓
Stripe Checkout
    ↓
Payment Success
    ↓
Dashboard
```

Upgrade Message:

```text
You've used 2,000 of 2,000 monthly words.

Upgrade to continue humanizing content.

✓ 30,000 words/month
✓ Larger documents
✓ Full transformation history
✓ All writing tones
```

---

# Billing

Provider:

- Stripe

Success Route:

```text
/billing/success
```

Display:

```text
✓ Payment Successful

Your subscription is now active.

Redirecting to dashboard...
```

Button:

```text
Go to Dashboard
```

---

# Folder Structure

```text
src/

app/
├── api/
│   ├── auth/
│   ├── humanize/
│   ├── history/
│   ├── billing/
│   └── webhooks/
│
├── dashboard/
│
lib/
├── ai/
├── auth/
├── billing/
├── usage/
├── db/
│
prisma/
│
types/
```

---

# Build Order

## Sprint 1

- Docker PostgreSQL
- Prisma
- Better Auth
- Google OAuth
- GitHub OAuth
- Email Authentication

## Sprint 2

- Dashboard
- Usage Tracking
- Word Counting
- Humanizer API
- Gemini Integration

## Sprint 3

- History
- Monthly Reset Logic
- Usage Widgets

## Sprint 4

- Stripe
- Upgrade Modal
- Subscription Management
- Billing Page

## Sprint 5

- Supabase Migration
- Vercel Deployment
- Analytics
- Custom Domain

---

# MVP Success Criteria

A user can:

1. Sign up/login
2. Access dashboard
3. Humanize text
4. Consume credits
5. View remaining credits
6. Reach free limit
7. Upgrade via Stripe
8. Continue using the service
9. View previous transformations

When these flows work reliably, the MVP is ready for beta testing.
