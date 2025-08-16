'use client'

import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { LogOut, Upload, Home } from 'lucide-react'

export default function Navbar() {
    const { data: session, status } = useSession()

    return (
        <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center h-16">
                    <Link href="/" className="flex items-center space-x-2">
                        <span className="text-xl font-bold text-primary">OpenPast</span>
                    </Link>

                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" asChild>
                            <Link href="/" className="flex items-center space-x-2">
                                <Home className="h-4 w-4" />
                                <span>Home</span>
                            </Link>
                        </Button>

                        {session ? (
                            <>
                                <Button asChild>
                                    <Link href="/upload" className="flex items-center space-x-2">
                                        <Upload className="h-4 w-4" />
                                        <span>Upload</span>
                                    </Link>
                                </Button>

                                <div className="flex items-center space-x-2">
                                    {session.user?.image && (
                                        <Image
                                            src={session.user.image}
                                            alt={session.user.name || 'User'}
                                            width={32}
                                            height={32}
                                            className="rounded-full"
                                        />
                                    )}
                                    <span className="text-sm text-muted-foreground">
                                        {session.user?.name}
                                    </span>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => signOut()}
                                        className="flex items-center space-x-1"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        <span>Sign Out</span>
                                    </Button>
                                </div>
                            </>
                        ) : status === 'loading' ? (
                            <div className="text-muted-foreground">Loading...</div>
                        ) : (
                            <Button asChild>
                                <Link href="/auth/signin">
                                    Sign In
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    )
}
