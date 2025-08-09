import Link from 'next/link'
import React from 'react'

type Props = {}

export default function NotFound({}: Props) {
  return (
   <div className="container mx-auto flex items-center min-h-screen justify-center gap-2 flex-col">
     <h2 className='text-xl font-medium'>Route Not Found</h2>
     <Link href={'/'} className='bg-black text-white rounded-xl px-3 py-2'>Go back home</Link>
   </div>
  )
}