'use client'
import { Home, Search, PlusCircle, MessageCircle, User } from 'lucide-react'
import Link from 'next/link'

export default function BottomNav() {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden z-50">
      <div className="flex justify-around py-2">
        <Link href="/" className="flex flex-col items-center text-green-600">
          <Home size={24} />
          <span className="text-xs">Home</span>
        </Link>
        <Link href="/search" className="flex flex-col items-center">
          <Search size={24} />
          <span className="text-xs">Search</span>
        </Link>
        <Link href="/sell" className="flex flex-col items-center -mt-8">
          <div className="bg-green-600 text-white p-4 rounded-full shadow-lg">
            <PlusCircle size={32} />
          </div>
        </Link>
        <Link href="/chat" className="flex flex-col items-center">
          <MessageCircle size={24} />
          <span className="text-xs">Chat</span>
        </Link>
        <Link href="/profile" className="flex flex-col items-center">
          <User size={24} />
          <span className="text-xs">Me</span>
        </Link>
      </div>
    </div>
  )
}