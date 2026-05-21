'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { useStudentStore } from '@/lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import {
  Trophy,
  Medal,
  Star,
  TrendingUp,
  Eye,
  Crown,
  Award,
  Users,
  ChevronRight,
  Sparkles
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts'

export default function LeaderboardPage() {
  const students = useStudentStore((state) => state.students)
  
  const [courseFilter, setCourseFilter] = useState<string>('all')
  const [semesterFilter, setSemesterFilter] = useState<string>('all')
  
  const sortedStudents = useMemo(() => {
    let filtered = students.filter(student => {
      const matchesCourse = courseFilter === 'all' || student.course.toString() === courseFilter
      const matchesSemester = semesterFilter === 'all' || student.semester.toString() === semesterFilter
      return matchesCourse && matchesSemester
    })
    
    return filtered.sort((a, b) => b.finalScore - a.finalScore)
  }, [students, courseFilter, semesterFilter])
  
  // Top 3 for podium
  const topThree = sortedStudents.slice(0, 3)
  
  // Chart data for top 10
  const chartData = sortedStudents.slice(0, 10).map((student, index) => ({
    name: student.fullName.split(' ')[0],
    score: student.finalScore,
    fullName: student.fullName,
    rank: index + 1
  }))
  
  const getChartColor = (index: number) => {
    if (index === 0) return '#FFD700' // Gold
    if (index === 1) return '#C0C0C0' // Silver
    if (index === 2) return '#CD7F32' // Bronze
    return '#3b82f6'
  }
  
  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-6 w-6 text-yellow-500" />
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />
      case 3:
        return <Medal className="h-6 w-6 text-amber-700" />
      default:
        return <span className="w-6 h-6 flex items-center justify-center text-sm font-bold text-muted-foreground">{rank}</span>
    }
  }
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'retained':
        return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
      case 'suspended':
        return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
      case 'eliminated':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
      default:
        return ''
    }
  }
  
  const getStatusText = (status: string) => {
    switch (status) {
      case 'retained':
        return 'Saqlanib qolgan'
      case 'suspended':
        return 'To\'xtatilgan'
      case 'eliminated':
        return 'Bekor qilingan'
      default:
        return status
    }
  }
  
  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Trophy className="h-6 w-6 text-amber-500" />
            Reyting jadvali
          </h1>
          <p className="text-muted-foreground mt-1">
            Yakuniy ballarga asoslangan talabalar reytingi
          </p>
        </div>
        
        {/* Filters */}
        <div className="flex gap-3">
          <Select value={courseFilter} onValueChange={setCourseFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Kurs" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Barcha kurslar</SelectItem>
              <SelectItem value="1">1-kurs</SelectItem>
              <SelectItem value="2">2-kurs</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={semesterFilter} onValueChange={setSemesterFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Semestr" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Barcha semestrlar</SelectItem>
              <SelectItem value="1">1-semestr</SelectItem>
              <SelectItem value="2">2-semestr</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      {/* Top 3 Podium */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* 2nd Place */}
        <Card className="order-2 md:order-1 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gray-300" />
          <CardContent className="pt-6 text-center">
            {topThree[1] ? (
              <>
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-3">
                  <Medal className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-sm text-muted-foreground">2-o&apos;rin</p>
                <p className="font-bold text-lg mt-1">{topThree[1].fullName}</p>
                <p className="text-xs text-muted-foreground">{topThree[1].groupName}</p>
                <div className="mt-3">
                  <p className="text-3xl font-bold">{topThree[1].finalScore.toFixed(1)}</p>
                  <p className="text-xs text-muted-foreground">ball</p>
                </div>
                <Button variant="ghost" size="sm" className="mt-3" asChild>
                  <Link href={`/dashboard/students/${topThree[1].id}`}>
                    Profilni ko&apos;rish
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              </>
            ) : (
              <p className="text-muted-foreground py-8">Talaba yo&apos;q</p>
            )}
          </CardContent>
        </Card>
        
        {/* 1st Place */}
        <Card className="order-1 md:order-2 relative overflow-hidden border-yellow-300 dark:border-yellow-800 shadow-lg">
          <div className="absolute top-0 left-0 right-0 h-1 bg-yellow-400" />
          <div className="absolute top-4 right-4">
            <Sparkles className="h-5 w-5 text-yellow-500 animate-pulse" />
          </div>
          <CardContent className="pt-6 text-center">
            {topThree[0] ? (
              <>
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-yellow-100 dark:bg-yellow-900/30 mb-3">
                  <Crown className="h-10 w-10 text-yellow-500" />
                </div>
                <p className="text-sm font-medium text-yellow-600 dark:text-yellow-400">1-o&apos;rin</p>
                <p className="font-bold text-xl mt-1">{topThree[0].fullName}</p>
                <p className="text-sm text-muted-foreground">{topThree[0].groupName}</p>
                <div className="mt-4">
                  <p className="text-4xl font-bold text-yellow-600 dark:text-yellow-400">{topThree[0].finalScore.toFixed(1)}</p>
                  <p className="text-sm text-muted-foreground">ball</p>
                </div>
                <Button variant="default" size="sm" className="mt-4" asChild>
                  <Link href={`/dashboard/students/${topThree[0].id}`}>
                    Profilni ko&apos;rish
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              </>
            ) : (
              <p className="text-muted-foreground py-8">Talaba yo&apos;q</p>
            )}
          </CardContent>
        </Card>
        
        {/* 3rd Place */}
        <Card className="order-3 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-amber-600" />
          <CardContent className="pt-6 text-center">
            {topThree[2] ? (
              <>
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-900/30 mb-3">
                  <Medal className="h-8 w-8 text-amber-700" />
                </div>
                <p className="text-sm text-muted-foreground">3-o&apos;rin</p>
                <p className="font-bold text-lg mt-1">{topThree[2].fullName}</p>
                <p className="text-xs text-muted-foreground">{topThree[2].groupName}</p>
                <div className="mt-3">
                  <p className="text-3xl font-bold">{topThree[2].finalScore.toFixed(1)}</p>
                  <p className="text-xs text-muted-foreground">ball</p>
                </div>
                <Button variant="ghost" size="sm" className="mt-3" asChild>
                  <Link href={`/dashboard/students/${topThree[2].id}`}>
                    Profilni ko&apos;rish
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              </>
            ) : (
              <p className="text-muted-foreground py-8">Talaba yo&apos;q</p>
            )}
          </CardContent>
        </Card>
      </div>
      
      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Top 10 ko&apos;rsatkichlar
          </CardTitle>
          <CardDescription>Eng yaxshi talabalarning yakuniy ballari taqqoslanmasi</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" domain={[0, 'dataMax + 10']} />
                <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 12 }} />
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload
                      return (
                        <div className="bg-popover border rounded-lg shadow-lg p-3">
                          <p className="font-medium">{data.fullName}</p>
                          <p className="text-sm text-muted-foreground">
                            #{data.rank}-o&apos;rin - {data.score.toFixed(1)} ball
                          </p>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getChartColor(index)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      
      {/* Full Rankings Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="h-5 w-5" />
            To&apos;liq reyting
          </CardTitle>
          <CardDescription>
            Yakuniy ball bo&apos;yicha reytinglangan {sortedStudents.length} ta talaba
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {sortedStudents.map((student, index) => (
              <Link
                key={student.id}
                href={`/dashboard/students/${student.id}`}
                className={`flex items-center gap-4 p-4 rounded-lg border transition-colors hover:bg-accent/50 ${
                  index < 3 ? 'bg-accent/20' : ''
                }`}
              >
                {/* Rank */}
                <div className="flex-shrink-0 w-10 flex justify-center">
                  {getRankIcon(index + 1)}
                </div>
                
                {/* Student Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium truncate">{student.fullName}</p>
                    <Badge className={`text-xs ${getStatusColor(student.grantStatus)}`}>
                      {getStatusText(student.grantStatus)}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {student.studentCode} • {student.groupName}
                  </p>
                </div>
                
                {/* Stats */}
                <div className="hidden md:flex items-center gap-6 text-sm">
                  <div className="text-center">
                    <p className="font-medium">{student.gpa}%</p>
                    <p className="text-xs text-muted-foreground">GPA</p>
                  </div>
                </div>
                
                {/* Final Score */}
                <div className="text-right">
                  <p className={`text-xl font-bold ${
                    index === 0 ? 'text-yellow-600 dark:text-yellow-400' :
                    index === 1 ? 'text-gray-500' :
                    index === 2 ? 'text-amber-700 dark:text-amber-500' : ''
                  }`}>
                    {student.finalScore.toFixed(1)}
                  </p>
                  <p className="text-xs text-muted-foreground">ball</p>
                </div>
                
                {/* Action */}
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
