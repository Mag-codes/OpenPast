import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import UploadForm from '@/components/UploadForm'

export default async function UploadPage() {
    const session = await auth()

    if (!session) {
        redirect('/auth/signin')
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-2xl">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                    Upload Past Paper
                </h1>
                <p className="text-gray-600">
                    Share your past papers with the community
                </p>
            </div>

            <UploadForm />
        </div>
    )
}
