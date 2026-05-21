'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { useStudentStore } from '@/lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Progress } from '@/components/ui/progress'
import {
  Search,
  Filter,
  Eye,
  AlertTriangle,
  XCircle,
  CheckCircle,
  Users
} from 'lucide-react'
import { AddStudentDialog } from '@/components/add-student-dialog'

export default function StudentsPage() {
  const students = useStudentStore((state) => state.students)
  
  const [searchQuery, setSearchQuery] = useState('')
  const [courseFilter, setCourseFilter] = useState<string>('all')
  const [semesterFilter, setSemesterFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      // Search filter
      const matchesSearch = searchQuery === '' || 
        student.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.studentCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.email.toLowerCase().includes(searchQuery.toLowerCase())
      
      // Course filter
      const matchesCourse = courseFilter === 'all' || 
        student.course.toString() === courseFilter
      
      // Semester filter
      const matchesSemester = semesterFilter === 'all' || 
        student.semester.toString() === semesterFilter
      
      // Status filter
      const matchesStatus = statusFilter === 'all' || 
        student.grantStatus === statusFilter
      
      return matchesSearch && matchesCourse && matchesSemester && matchesStatus
    })
  }, [students, searchQuery, courseFilter, semesterFilter, statusFilter])
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'retained':
        return (
          <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
            <CheckCircle className="w-3 h-3 mr-1" />
            Saqlanib qolgan
          </Badge>
        )
      case 'suspended':
        return (
          <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
            <AlertTriangle className="w-3 h-3 mr-1" />
            To&apos;xtatilgan
          </Badge>
        )
      case 'eliminated':
        return (
          <Badge variant="destructive">
            <XCircle className="w-3 h-3 mr-1" />
            Bekor qilingan
          </Badge>
        )
      default:
        return null
    }
  }
  
  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Talabalar ro&apos;yxati</h1>
          <p className="text-muted-foreground mt-1">
            Grant tizimidagi barcha talabalarni boshqaring va ko&apos;ring
          </p>
        </div>
        <AddStudentDialog />
      </div>
      
      {/* Filters */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Filtrlar
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Ism, talaba kodi yoki email bo'yicha qidirish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            
            {/* Course Filter */}
            <Select value={courseFilter} onValueChange={setCourseFilter}>
              <SelectTrigger className="w-full lg:w-40">
                <SelectValue placeholder="Kurs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Barcha kurslar</SelectItem>
                <SelectItem value="1">1-kurs</SelectItem>
                <SelectItem value="2">2-kurs</SelectItem>
              </SelectContent>
            </Select>
            
            {/* Semester Filter */}
            <Select value={semesterFilter} onValueChange={setSemesterFilter}>
              <SelectTrigger className="w-full lg:w-40">
                <SelectValue placeholder="Semestr" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Barcha semestrlar</SelectItem>
                <SelectItem value="1">1-semestr</SelectItem>
                <SelectItem value="2">2-semestr</SelectItem>
              </SelectContent>
            </Select>
            
            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full lg:w-40">
                <SelectValue placeholder="Holat" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Barcha holatlar</SelectItem>
                <SelectItem value="retained">Saqlanib qolgan</SelectItem>
                <SelectItem value="suspended">To&apos;xtatilgan</SelectItem>
                <SelectItem value="eliminated">Bekor qilingan</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      
      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{filteredStudents.length}</span> ta talaba{' '}
          <span className="font-medium text-foreground">{students.length}</span> tadan ko&apos;rsatilmoqda
        </p>
      </div>
      
      {/* Students Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[250px]">Talaba</TableHead>
                  <TableHead>Guruh</TableHead>
                  <TableHead className="text-center">GPA</TableHead>
                  <TableHead className="text-center">Yakuniy ball</TableHead>
                  <TableHead className="text-center">Holat</TableHead>
                  <TableHead className="text-right">Amallar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                      <p className="text-muted-foreground">Filtrlaringizga mos talaba topilmadi</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{student.fullName}</p>
                          <p className="text-xs text-muted-foreground">{student.studentCode}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm">{student.groupName}</p>
                          <p className="text-xs text-muted-foreground">
                            {student.course}-kurs, {student.semester}-sem
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col items-center gap-1">
                          <span className={`text-sm font-medium ${student.gpa < 80 ? 'text-destructive' : ''}`}>
                            {student.gpa}%
                          </span>
                          <Progress 
                            value={student.gpa} 
                            className={`h-1.5 w-16 ${student.gpa < 80 ? '[&>div]:bg-destructive' : ''}`}
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-sm font-bold">{student.finalScore.toFixed(1)}</span>
                          <span className="text-xs text-muted-foreground">ball</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {getStatusBadge(student.grantStatus)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/dashboard/students/${student.id}`}>
                            <Eye className="h-4 w-4 mr-1" />
                            Ko&apos;rish
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
