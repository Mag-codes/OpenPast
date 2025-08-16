'use client'

import { useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Upload, FileText, AlertCircle } from 'lucide-react'

const uploadSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    course: z.string().min(1, 'Course is required'),
    year: z.number().min(1900).max(new Date().getFullYear() + 1),
})

type UploadFormData = z.infer<typeof uploadSchema>

export default function UploadForm() {
    const [file, setFile] = useState<File | null>(null)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    const form = useForm<UploadFormData>({
        resolver: zodResolver(uploadSchema),
        defaultValues: {
            title: '',
            course: '',
            year: new Date().getFullYear(),
        },
    })

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        accept: {
            'image/*': ['.png', '.jpg', '.jpeg', '.gif'],
            'application/pdf': ['.pdf'],
        },
        maxFiles: 1,
        onDrop: (acceptedFiles) => {
            if (acceptedFiles.length > 0) {
                setFile(acceptedFiles[0])
                setError(null)
            }
        },
        onDropRejected: () => {
            setError('Please upload a valid image or PDF file')
        },
    })

    const uploadMutation = useMutation({
        mutationFn: async (formData: FormData) => {
            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            })

            if (!response.ok) {
                const error = await response.json()
                throw new Error(error.error || 'Upload failed')
            }

            return response.json()
        },
        onSuccess: (data) => {
            router.push(`/papers/${data.paperId}`)
        },
        onError: (error) => {
            setError(error.message)
        },
    })

    const onSubmit = async (data: UploadFormData) => {
        if (!file) {
            setError('Please select a file to upload')
            return
        }

        const formData = new FormData()
        formData.append('file', file)
        formData.append('title', data.title)
        formData.append('course', data.course)
        formData.append('year', data.year.toString())

        uploadMutation.mutate(formData)
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    Upload Past Paper
                </CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    {error && (
                        <div className="flex items-center gap-2 p-4 text-sm text-destructive-foreground bg-destructive/10 rounded-lg">
                            <AlertCircle className="h-4 w-4" />
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="title">Paper Title *</Label>
                            <Input
                                id="title"
                                {...form.register('title')}
                                placeholder="e.g., Final Exam - Computer Science"
                            />
                            {form.formState.errors.title && (
                                <p className="text-sm text-destructive">
                                    {form.formState.errors.title.message}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="course">Course *</Label>
                            <Input
                                id="course"
                                {...form.register('course')}
                                placeholder="e.g., CS101, Mathematics, Physics"
                            />
                            {form.formState.errors.course && (
                                <p className="text-sm text-destructive">
                                    {form.formState.errors.course.message}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="year">Year *</Label>
                            <Input
                                id="year"
                                type="number"
                                {...form.register('year', { valueAsNumber: true })}
                                min="1900"
                                max={new Date().getFullYear() + 1}
                            />
                            {form.formState.errors.year && (
                                <p className="text-sm text-destructive">
                                    {form.formState.errors.year.message}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Paper File *</Label>
                        <div
                            {...getRootProps()}
                            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${isDragActive
                                    ? 'border-primary bg-primary/5'
                                    : 'border-border hover:border-primary/50'
                                }`}
                        >
                            <input {...getInputProps()} />
                            {file ? (
                                <div className="space-y-2">
                                    <FileText className="h-8 w-8 mx-auto text-primary" />
                                    <p className="text-sm font-medium text-foreground">
                                        {file.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {(file.size / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                </div>
                            ) : isDragActive ? (
                                <div className="space-y-2">
                                    <Upload className="h-8 w-8 mx-auto text-primary" />
                                    <p className="text-sm text-primary">Drop the file here...</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                                    <p className="text-sm text-foreground">
                                        Drag and drop a file here, or click to select
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Supports: Images (PNG, JPG, JPEG, GIF) and PDF files
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Button
                            type="submit"
                            disabled={uploadMutation.isPending || !file}
                            className="flex items-center gap-2"
                        >
                            {uploadMutation.isPending ? (
                                <>
                                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                    Uploading...
                                </>
                            ) : (
                                <>
                                    <Upload className="h-4 w-4" />
                                    Upload Paper
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}
