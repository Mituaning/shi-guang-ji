'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useState } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { GlobalSearch } from '@/components/search/GlobalSearch'
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
  SheetClose,
  SheetFooter
} from '@/components/ui/sheet'
import { Separator } from '@/components/ui/separator'
import {
  User,
  Settings,
  LogOut,
  Menu,
  Home,
  BookOpen,
  Camera,
  Calendar,
  Database,
  BarChart3,
  Palette,
  Sparkles,
  ChevronRight
} from 'lucide-react'

const navigation = [
  {
    name: '首页',
    href: '/dashboard',
    icon: Home,
  },
  {
    name: '每日打卡',
    href: '/check-in',
    icon: Calendar,
  },
  {
    name: '我的日记',
    href: '/diary',
    icon: BookOpen,
  },
  {
    name: '媒体库',
    href: '/media',
    icon: Camera,
  },
  {
    name: '创意空间',
    href: '/creative-space',
    icon: Sparkles,
  },
  {
    name: '数据统计',
    href: '/stats',
    icon: BarChart3,
  },
  {
    name: '主题中心',
    href: '/themes',
    icon: Palette,
  },
]

export function Header() {
  const { user, profile, signOut } = useAuthStore()
  const router = useRouter()
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  const handleMobileSignOut = async () => {
    await handleSignOut()
    setMobileMenuOpen(false)
  }

  const getInitials = (name: string | null) => {
    if (!name) return 'U'
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        {/* Logo */}
        <div className="mr-4 hidden md:flex">
          <Link href="/dashboard" className="mr-6 flex items-center space-x-2">
            <div className="h-6 w-6 rounded-full bg-primary" />
            <span className="hidden font-bold sm:inline-block">Tsuki</span>
          </Link>
        </div>

        {/* Mobile menu button */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              className="mr-2 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden"
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">切换菜单</span>
            </Button>
          </SheetTrigger>
          <SheetContent className="w-full max-w-sm p-0">
            <SheetHeader className="px-6 py-4">
              <SheetTitle>导航菜单</SheetTitle>
              <SheetDescription>快速访问Tsuki的个人空间核心功能</SheetDescription>
            </SheetHeader>
            <div className="space-y-6 px-6 py-4">
              <GlobalSearch
                className="md:hidden"
                placeholder="搜索内容..."
                showFilters={false}
              />
              <div className="space-y-2">
                {navigation.map(item => {
                  const isActive = pathname?.startsWith(item.href)
                  return (
                    <SheetClose asChild key={item.href}>
                      <Link
                        href={item.href}
                        className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm font-medium transition ${
                          isActive ? 'border-primary bg-primary/5 text-primary' : 'border-transparent bg-muted/40 text-foreground'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <item.icon className="h-4 w-4" />
                          {item.name}
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </Link>
                    </SheetClose>
                  )
                })}
              </div>

              <Separator />

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={profile?.avatar_url || ''} alt={profile?.username || '用户'} />
                    <AvatarFallback>{getInitials(profile?.username || null)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{profile?.username || '用户'}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                </div>
                <ThemeSwitcher variant="icon" />
              </div>
            </div>
            <SheetFooter className="space-y-3">
              <Button variant="secondary" asChild className="w-full">
                <SheetClose asChild>
                  <Link href="/profile" className="flex items-center justify-center gap-2">
                    <User className="h-4 w-4" /> 个人资料
                  </Link>
                </SheetClose>
              </Button>
              <Button
                variant="destructive"
                className="w-full"
                onClick={handleMobileSignOut}
              >
                <LogOut className="mr-2 h-4 w-4" /> 退出登录
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>

        {/* Navigation */}
        <nav className="flex items-center space-x-6 text-sm font-medium">
          {navigation.map(item => {
            const isActive = pathname?.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-1 transition-colors hover:text-foreground ${
                  isActive ? 'text-foreground' : 'text-foreground/60'
                } hidden md:flex`}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.name}</span>
              </Link>
            )
          })}
        </nav>

        {/* Right side */}
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none max-w-sm">
            <GlobalSearch className="hidden md:block" placeholder="搜索内容..." showFilters={false} />
          </div>

          {/* Theme switcher */}
          <div className="hidden md:block">
            <ThemeSwitcher variant="icon" />
          </div>

          {/* User menu */}
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={profile?.avatar_url || ''} alt={profile?.username || '用户'} />
                    <AvatarFallback>{getInitials(profile?.username || null)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{profile?.username || '用户'}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="flex items-center">
                    <User className="mr-2 h-4 w-4" />
                    <span>个人资料</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/data" className="flex items-center">
                    <Database className="mr-2 h-4 w-4" />
                    <span>数据管理</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/themes" className="flex items-center">
                    <Palette className="mr-2 h-4 w-4" />
                    <span>主题设置</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>设置</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>退出登录</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  )
}
