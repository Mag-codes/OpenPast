import { db } from '@/lib/db'
import { papers, questions, users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import Link from 'next/link'

interface PageProps {
    params: {
        id: string
    }
}

export default async function PaperPage({ params }: PageProps) {
    const paper = await db
        .select({
            paper: papers,
            uploader: users,
        })
        .from(papers)
        .leftJoin(users, eq(papers.uploadedBy, users.id))
        .where(eq(papers.id, params.id))
        .limit(1)

    if (!paper.length) {
        notFound()
    }

    const paperData = paper[0]

    const paperQuestions = await db
        .select()
        .from(questions)
        .where(eq(questions.paperId, params.id))
        .orderBy(questions.orderIndex)

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <div className="mb-6">
                <Link
                    href="/"
                    className="text-blue-600 hover:text-blue-800 mb-4 inline-block"
                >
                    ← Back to Home
                </Link>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <div className="mb-4">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        {paperData.paper.title}
                    </h1>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            {paperData.paper.course}
                        </span>
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                            {paperData.paper.year}
                        </span>
                        <span>
                            Uploaded by {paperData.uploader?.name || 'Unknown'}
                        </span>
                        <span>
                            {new Date(paperData.paper.createdAt).toLocaleDateString()}
                        </span>
                    </div>
                </div>

                {paperData.paper.fileUrl && (
                    <div className="mb-4">
                        <a
                            href={paperData.paper.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
                        >
                            View Original File
                        </a>
                    </div>
                )}
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                    Questions ({paperQuestions.length})
                </h2>

                {paperQuestions.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-gray-500">
                            {paperData.paper.processingStatus === 'processing'
                                ? 'Questions are being extracted...'
                                : 'No questions found in this paper.'}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {paperQuestions.map((question, index) => (
                            <div key={question.id} className="border-l-4 border-blue-500 pl-4">
                                <h3 className="font-semibold text-gray-900 mb-2">
                                    Question {index + 1}
                                </h3>
                                <p className="text-gray-700 whitespace-pre-wrap">
                                    {question.text}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
