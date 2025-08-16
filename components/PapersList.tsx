'use client'

import { useQuery } from '@tanstack/react-query'
import { Paper } from '@/lib/db/schema'
import PaperCard from './PaperCard'
import { Skeleton } from '@/components/ui/skeleton'

async function fetchRecentPapers(): Promise<Paper[]> {
    const response = await fetch('/api/papers?limit=12')
    if (!response.ok) {
        throw new Error('Failed to fetch papers')
    }
    return response.json()
}

export default function PapersList() {
    const { data: papers, isLoading, error } = useQuery({
        queryKey: ['papers', 'recent'],
        queryFn: fetchRecentPapers,
    })

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-48 w-full" />
                ))}
            </div>
        )
    }

    if (error) {
        return (
            <div className="text-center py-12">
                <p className="text-destructive">Failed to load papers. Please try again.</p>
            </div>
        )
    }

    if (!papers || papers.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">
                    No papers uploaded yet. Be the first to contribute!
                </p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {papers.map((paper) => (
                <PaperCard key={paper.id} paper={paper} />
            ))}
        </div>
    )
}
