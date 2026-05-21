'use client'

import { useStudentStore } from '@/lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Users,
  GraduationCap,
  AlertTriangle,
  XCircle,
  TrendingUp,
  Clock,
  Award,
  BarChart3
} from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
  const students = useStudentStore((state) => state.students)
  
  const stats = {
    totalStudents: students.length,
    retainedGrants: students.filter(s => s.grantStatus === 'retained').length,
    suspendedGrants: students.filter(s => s.grantStatus === 'suspended').length,
    eliminatedGrants: students.filter(s => s.grantStatus === 'eliminated').length,
    averageGPA: Math.round(students.reduce((sum, s) => sum + s.gpa, 0) / students.length),
    averageAttendance: Math.round(students.reduce((sum, s) => sum + s.attendanceRate, 0) / students.length),
    activePenalties: students.reduce((sum, s) => sum + s.penalties.filter(p => !p.isRecovered).length, 0),
    pendingRecoveryTasks: students.reduce((sum, s) => sum + s.recoveryTasks.filter(t => !t.isVerified).length, 0)
  }
  
  // Top 5 students by final score
  const topStudents = [...students]
    .sort((a, b) => b.finalScore - a.finalScore)
    .slice(0, 5)
  
  // Students needing attention (suspended or eliminated)
  const studentsNeedingAttention = students
    .filter(s => s.grantStatus === 'suspended' || s.grantStatus === 'eliminated')
  
  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Boshqaruv paneli</h1>
        <p className="text-muted-foreground mt-1">
          Talabalar grant boshqaruv tizimi umumiy ko&apos;rinishi
        </p>
      </div>
      
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Jami talabalar</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStudents}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Joriy semestrda ro&apos;yxatdan o&apos;tgan
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Grantlar saqlanib qolgan</CardTitle>
            <GraduationCap className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{stats.retainedGrants}</div>
            <Progress value={(stats.retainedGrants / stats.totalStudents) * 100} className="mt-2 h-2 [&>div]:bg-emerald-500" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Grantlar to&apos;xtatilgan</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.suspendedGrants}</div>
            <p className="text-xs text-muted-foreground mt-1">
              GPA 80% dan past
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Bekor qilingan</CardTitle>
            <XCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{stats.eliminatedGrants}</div>
            <p className="text-xs text-muted-foreground mt-1">
              To&apos;lov muddati o&apos;tganligi sababli
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Secondary Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">O&apos;rtacha GPA</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageGPA}%</div>
            <Progress value={stats.averageGPA} className="mt-2 h-2" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Davomat darajasi</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageAttendance}%</div>
            <Progress value={stats.averageAttendance} className="mt-2 h-2" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Faol jarimalar</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activePenalties}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Tiklanmagan jarimalar
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Kutilayotgan tiklash</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingRecoveryTasks}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Tekshirishni kutayotgan vazifalar
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Two Column Layout */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Students */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Eng yaxshi talabalar
                </CardTitle>
                <CardDescription>Eng yuqori yakuniy ballarga ega talabalar</CardDescription>
              </div>
              <Link 
                href="/dashboard/leaderboard" 
                className="text-sm text-primary hover:underline"
              >
                Hammasini ko&apos;rish
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topStudents.map((student, index) => (
                <Link 
                  key={student.id}
                  href={`/dashboard/students/${student.id}`}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{student.fullName}</p>
                    <p className="text-xs text-muted-foreground">{student.groupName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{student.finalScore.toFixed(1)}</p>
                    <p className="text-xs text-muted-foreground">ball</p>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
        
        {/* Students Needing Attention */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              E&apos;tibor talab qiladi
            </CardTitle>
            <CardDescription>Grantlari to&apos;xtatilgan yoki bekor qilingan talabalar</CardDescription>
          </CardHeader>
          <CardContent>
            {studentsNeedingAttention.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <GraduationCap className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Barcha talabalar yaxshi holatda!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {studentsNeedingAttention.map((student) => (
                  <Link 
                    key={student.id}
                    href={`/dashboard/students/${student.id}`}
                    className="flex items-center gap-4 p-3 rounded-lg border hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{student.fullName}</p>
                      <p className="text-xs text-muted-foreground">{student.studentCode}</p>
                    </div>
                    <Badge 
                      variant={student.grantStatus === 'eliminated' ? 'destructive' : 'secondary'}
                      className={student.grantStatus === 'suspended' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : ''}
                    >
                      {student.grantStatus === 'eliminated' ? 'Bekor qilingan' : 'To\'xtatilgan'}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
