import { auth } from '@/lib/auth'
import PapersList from '@/components/PapersList'
import SearchBar from '@/components/SearchBar'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Plus } from 'lucide-react'

export default async function HomePage() {
    const session = await auth()

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-bold text-foreground mb-4">
                    OpenPast
                </h1>
                <p className="text-xl text-muted-foreground mb-8">
                    Your centralized repository for past examination papers
                </p>

                <SearchBar />

                {session && (
                    <Button asChild className="mt-6">
                        <Link href="/upload" className="flex items-center gap-2">
                            <Plus className="h-4 w-4" />
                            Upload New Paper
                        </Link>
                    </Button>
                )}
            </div>

            <div className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                    Recent Papers
                </h2>

                <PapersList />
            </div>
        </div>
    )
}
