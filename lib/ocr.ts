import { createWorker } from 'tesseract.js'

export async function extractTextFromImage(imageBuffer: Buffer): Promise<string> {
  const worker = await createWorker('eng')
  
  try {
    const ret = await worker.recognize(imageBuffer)
    return ret.data.text
  } finally {
    await worker.terminate()
  }
}

export async function extractTextFromPDF(pdfBuffer: Buffer): Promise<string> {
  // For PDF text extraction, you might want to use pdf-parse or similar
  // For now, we'll treat PDFs as images and use OCR
  // In a real implementation, you'd want to extract text directly from PDFs when possible
  return extractTextFromImage(pdfBuffer)
}
