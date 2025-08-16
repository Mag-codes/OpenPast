import Link from 'next/link'
import { Paper } from '@/lib/db/schema'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, BookOpen } from 'lucide-react'

interface PaperCardProps {
    paper: Paper
}

export default function PaperCard({ paper }: PaperCardProps) {
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
                return 'bg-green-100 text-green-800'
            case 'processing':
                return 'bg-yellow-100 text-yellow-800'
            case 'failed':
                return 'bg-red-100 text-red-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    const getStatusText = (status: string) => {
        switch (status) {
            case 'completed':
                return 'Ready'
            case 'processing':
                return 'Processing...'
            case 'failed':
                return 'Failed'
            default:
                return 'Pending'
        }
    }

    return (
        <Link href={`/papers/${paper.id}`}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg line-clamp-2">
                        {paper.title}
                    </CardTitle>
                    <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary" className="flex items-center gap-1">
                            <BookOpen className="h-3 w-3" />
                            {paper.course}
                        </Badge>
                        <Badge variant="outline" className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {paper.year}
                        </Badge>
                    </div>
                </CardHeader>

                <CardContent className="pt-0">
                    <div className="flex justify-between items-center text-sm text-muted-foreground">
                        <span>
                            {new Date(paper.createdAt).toLocaleDateString()}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs ${getStatusColor(paper.processingStatus || 'pending')}`}>
                            {getStatusText(paper.processingStatus || 'pending')}
                        </span>
                    </div>
                </CardContent>
            </Card>
        </Link>
    )
}
