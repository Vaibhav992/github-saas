"use client"

import { Bot, CreditCard, LayoutDashboard, Plus, Presentation, Home } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "~/components/ui/button"
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "~/components/ui/sidebar"
import { cn } from "~/lib/utils"
import useProject from "~/hooks/use-project"
import { Logo } from "../components/logo"

export function AppSidebar(){
    const router = useRouter();
    const pathname = usePathname();
    const {open} = useSidebar();
    const {projects, projectId, setProjectId}= useProject();
    const items=[{
        title:"Dashboard",
        url:"/dashboard",
        icon:LayoutDashboard
    },{
        title:"Q&A",
        url:"/qa",
        icon:Bot
    },{
        title:"Meetings",
        url:"/meetings",
        icon:Presentation
    },{
        title:"Billing",
        url:"/billing",
        icon:CreditCard
    }
]

    const handleLogoClick = () => {
        router.push('/');
    };

    return (
        <Sidebar collapsible="icon" variant="floating" className="border-r border-gray-200 bg-white/95 backdrop-blur-sm">
            <SidebarHeader className="border-b border-gray-200 bg-gradient-to-r from-purple-50 to-pink-50">
                <div className="flex items-center gap-3 p-4">
                    <div 
                        onClick={handleLogoClick}
                        className="cursor-pointer hover:scale-105 transition-transform duration-200"
                    >
                        <Logo size="sm" />
                    </div>
                    {open && (
                        <div className="flex flex-col">
                            <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                                Victoria AI
                            </h1>
                            <p className="text-xs text-gray-500">AI Development Assistant</p>
                        </div>
                    )}
                </div>
            </SidebarHeader>
            <SidebarContent className="p-2">
                <SidebarGroup>
                    <SidebarGroupLabel className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Application
                    </SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu> 
                            {items.map((item)=>{
                                return(
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton asChild>
                                            <Link href={item.url} className={cn(
                                                "transition-all duration-200 hover:bg-purple-50 hover:text-purple-700 rounded-lg",
                                                {
                                                    'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg': pathname === item.url,
                                                    'text-gray-700': pathname !== item.url
                                                }
                                            )}>
                                                <item.icon className="h-5 w-5"/>
                                                <span className="font-medium">{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                )
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup>
                    <SidebarGroupLabel className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Your Projects
                    </SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu> 
                            {projects?.map((project)=>{
                                return(
                                    <SidebarMenuItem key={project.name}>
                                        <SidebarMenuButton asChild>
                                            <div onClick={()=>{
                                                setProjectId(project.id);
                                                if (pathname !== '/dashboard') {
                                                    router.push('/dashboard');
                                                }
                                            }} className={cn(
                                                "cursor-pointer transition-all duration-200 hover:bg-purple-50 rounded-lg p-2",
                                                {
                                                    "bg-gradient-to-r from-purple-100 to-pink-100 border border-purple-200": project.id === projectId
                                                }
                                            )}>
                                                <div className={cn(
                                                    'rounded-lg border-2 size-6 flex items-center justify-center text-xs font-bold transition-all duration-200',
                                                    {
                                                        'bg-gradient-to-r from-purple-600 to-pink-600 text-white border-purple-600': project.id === projectId,
                                                        'bg-white text-gray-600 border-gray-300': project.id !== projectId
                                                    }
                                                )}>
                                                    <span>{project.name?.[0]?.toUpperCase() || 'P'}</span>
                                                </div>
                                                <span className={cn(
                                                    "font-medium transition-colors duration-200",
                                                    {
                                                        "text-purple-700": project.id === projectId,
                                                        "text-gray-700": project.id !== projectId
                                                    }
                                                )}>
                                                    {project.name}
                                                </span>
                                            </div>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                )
                            })}
                            <div className="h-2"></div>
                            {open && (
                                <SidebarMenuItem>
                                    <Link href={'/create'}>
                                        <Button 
                                            size={"sm"} 
                                            variant="outline" 
                                            className="w-full bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200 text-purple-700 hover:bg-gradient-to-r hover:from-purple-100 hover:to-pink-100 hover:border-purple-300 transition-all duration-200"
                                        >
                                            <Plus className="h-4 w-4 mr-2"/>
                                            Create Project
                                        </Button>
                                    </Link>
                                </SidebarMenuItem>
                            )}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    )
}