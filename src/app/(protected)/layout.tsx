import { UserButton } from '@clerk/nextjs'
import React from 'react'
import { SidebarProvider, SidebarTrigger } from '~/components/ui/sidebar'
import { AppSidebar } from './app-sidebar'
import { ModeToggle } from '../components/ThemeToggle'
import { Logo } from '../components/logo'

type Props = {
    children: React.ReactNode
}

const userButtonAppearance = {
    elements: {
      userButtonAvatarBox: "w-9 h-9",
      userButtonPopoverCard: "w-auto",
    },
};

const SideBarLayout = ({children}: Props) => {
  return (
    <SidebarProvider>
        <AppSidebar/>
        <main className='w-full m-2'>
            <div className='flex items-center gap-3 border border-gray-200 bg-white/95 backdrop-blur-sm shadow-sm rounded-xl p-3 px-4'>
                <SidebarTrigger className="hover:bg-gray-100 rounded-lg p-1 transition-colors duration-200" />
                
                {/* Logo and Title */}
                <div className="flex items-center gap-3 ml-2">
                    <Logo size="sm" />
                    <div className="hidden sm:block">
                        <h1 className="text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                            Victoria AI
                        </h1>
                        <p className="text-xs text-gray-500">Dashboard</p>
                    </div>
                </div>
                
                <div className="ml-auto flex items-center gap-2">
                    <ModeToggle/>
                    <UserButton appearance={userButtonAppearance}/>
                </div>
            </div>
            
            <div className="h-4"></div>
            
            {/* Main content */}
            <div className='border border-gray-200 bg-white/95 backdrop-blur-sm shadow-sm rounded-xl overflow-y-scroll h-[calc(100vh-6rem)] p-6'>
                {children}
            </div>
        </main>
    </SidebarProvider>
  )
}

export default SideBarLayout