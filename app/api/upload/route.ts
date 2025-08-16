import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { papers, questions } from '@/lib/db/schema'
import { supabase, STORAGE_BUCKET } from '@/lib/supabase'
import { extractTextFromImage, extractTextFromPDF } from '@/lib/ocr'
import { cleanExtractedText } from '@/lib/ai'
import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const title = formData.get('title') as string
    const course = formData.get('course') as string
    const year = parseInt(formData.get('year') as string)

    if (!file || !title || !course || !year) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Upload file to Supabase Storage
    const fileId = uuidv4()
    const fileName = `${fileId}-${file.name}`
    const fileBuffer = await file.arrayBuffer()

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(fileName, fileBuffer, {
        contentType: file.type,
      })

    if (uploadError) {
      console.error('Upload error:', uploadError)
      return NextResponse.json(
        { error: 'Failed to upload file' },
        { status: 500 }
      )
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(fileName)

    // Create paper record
    const [paper] = await db
      .insert(papers)
      .values({
        title,
        course,
        year,
        uploadedBy: session.user.id,
        fileUrl: publicUrl,
        fileName: file.name,
        fileSize: file.size,
        processingStatus: 'processing',
      })
      .returning()

    // Process file in background (extract text and questions)
    processFileAsync(paper.id, fileBuffer, file.type)

    return NextResponse.json({
      success: true,
      paperId: paper.id,
      message: 'Paper uploaded successfully. Questions are being extracted.',
    })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function processFileAsync(paperId: string, fileBuffer: ArrayBuffer, mimeType: string) {
  try {
    // Extract text using OCR
    const buffer = Buffer.from(fileBuffer)
    let extractedText: string

    if (mimeType.startsWith('image/')) {
      extractedText = await extractTextFromImage(buffer)
    } else if (mimeType === 'application/pdf') {
      extractedText = await extractTextFromPDF(buffer)
    } else {
      throw new Error('Unsupported file type')
    }

    // Clean text and extract questions using AI
    const questionTexts = await cleanExtractedText(extractedText)

    // Save questions to database
    if (questionTexts.length > 0) {
      const questionsData = questionTexts.map((text, index) => ({
        text,
        paperId,
        orderIndex: index + 1,
      }))

      await db.insert(questions).values(questionsData)
    }

    // Update paper status
    await db
      .update(papers)
      .set({ processingStatus: 'completed' })
      .where({ id: paperId })

  } catch (error) {
    console.error('Processing error:', error)
    
    // Update paper status to failed
    await db
      .update(papers)
      .set({ processingStatus: 'failed' })
      .where({ id: paperId })
  }
}
