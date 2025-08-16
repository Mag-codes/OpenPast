import { db } from '@/lib/db'
import { papers, users } from '@/lib/db/schema'
import { desc, ilike, or, eq } from 'drizzle-orm'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    let whereClause
    
    if (query) {
      whereClause = or(
        ilike(papers.title, `%${query}%`),
        ilike(papers.course, `%${query}%`),
        eq(papers.year, parseInt(query) || 0)
      )
    }

    const results = await db
      .select({
        id: papers.id,
        title: papers.title,
        course: papers.course,
        year: papers.year,
        processingStatus: papers.processingStatus,
        createdAt: papers.createdAt,
        uploadedBy: papers.uploadedBy,
        uploaderName: users.name,
      })
      .from(papers)
      .leftJoin(users, eq(papers.uploadedBy, users.id))
      .where(whereClause)
      .orderBy(desc(papers.createdAt))
      .limit(limit)
      .offset(offset)

    return NextResponse.json(results)
  } catch (error) {
    console.error('Papers API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch papers' },
      { status: 500 }
    )
  }
}
