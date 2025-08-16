# OpenPast - Past Papers Repository

A Next.js full-stack application for uploading, storing, and searching through past examination papers with AI-powered question extraction.

## Features

- **Authentication**: Google OAuth via Auth.js
- **File Upload**: Drag-and-drop interface with Supabase Storage
- **OCR Processing**: Extract text from images and PDFs using Tesseract.js
- **AI Question Extraction**: Clean and extract questions using Vercel AI SDK
- **Database**: PostgreSQL with Drizzle ORM on NeonDB
- **Search**: Full-text search across papers
- **Responsive Design**: Mobile-friendly UI with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, ShadCN UI, Tailwind CSS
- **State Management**: TanStack Query (React Query)
- **Backend**: Next.js API Routes
- **Database**: NeonDB (PostgreSQL) with Drizzle ORM
- **Authentication**: Auth.js with Google Provider
- **File Storage**: Supabase Storage
- **OCR**: Tesseract.js
- **AI**: Vercel AI SDK with OpenAI
- **Analytics**: Vercel Analytics
- **Forms**: React Hook Form with Zod validation

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- NeonDB account and database
- Supabase account and project
- Google OAuth app credentials
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/openpast.git
   cd openpast
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in your environment variables:
   
   ```env
   # Authentication
   AUTH_SECRET=your-auth-secret-here
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   
   # Database (Neon PostgreSQL)
   DATABASE_URL=postgresql://username:password@host/database?sslmode=require
   
   # Supabase Storage
   SUPABASE_URL=your-supabase-url
   SUPABASE_KEY=your-supabase-anon-key
   
   # AI Gateway (Vercel AI SDK)
   OPENAI_API_KEY=your-openai-api-key
   
   # Next.js
   NEXTAUTH_URL=http://localhost:3000
   ```

### Database Setup

1. **Generate and run migrations**
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

2. **Or push schema directly (for development)**
   ```bash
   npm run db:push
   ```

### Supabase Storage Setup

1. Create a bucket named `papers` in your Supabase Storage
2. Set the bucket to public read access for file URLs

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build and Deploy

```bash
npm run build
npm start
```

## Project Structure

```
├── app/                 # Next.js App Router pages
│   ├── api/            # API routes
│   ├── auth/           # Authentication pages
│   ├── papers/         # Paper detail pages
│   └── upload/         # Upload page
├── components/         # React components
├── lib/               # Utility libraries
│   ├── db/            # Database schema and connection
│   ├── auth.ts        # Auth.js configuration
│   ├── supabase.ts    # Supabase client
│   ├── ocr.ts         # OCR utilities
│   └── ai.ts          # AI processing
└── public/            # Static assets
```

## API Routes

- `POST /api/upload` - Upload and process papers
- `GET /api/papers` - Search and filter papers
- `GET /api/auth/[...nextauth]` - Authentication endpoints

## Database Schema

### Users
- id (UUID, Primary Key)
- name (String)
- email (String, Unique)
- image (String, Optional)
- createdAt (Timestamp)

### Papers
- id (UUID, Primary Key)
- title (String)
- course (String)
- year (Integer)
- uploadedBy (UUID, Foreign Key → Users.id)
- fileUrl (String, Optional)
- fileName (String, Optional)
- fileSize (Integer, Optional)
- processingStatus (String: pending|processing|completed|failed)
- createdAt (Timestamp)

### Questions
- id (UUID, Primary Key)
- text (String)
- paperId (UUID, Foreign Key → Papers.id)
- orderIndex (Integer)
- createdAt (Timestamp)

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you encounter any issues or have questions, please open an issue on GitHub.
