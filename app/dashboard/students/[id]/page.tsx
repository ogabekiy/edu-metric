'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useStudentStore } from '@/lib/store'
import { mockAssignmentGrades, calculateAcademicPoints, calculateAttendancePoints, calculateBaseScore } from '@/lib/mock-data'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Calendar,
  BookOpen,
  GraduationCap,
  Clock,
  FileText,
  Award,
  Star,
  Shield,
  AlertTriangle,
  XCircle,
  CheckCircle,
  Plus,
  Trash2,
  Briefcase,
  DollarSign,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  Target
} from 'lucide-react'
import { toast } from 'sonner'
import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
  PolarAngleAxis
} from 'recharts'

export default function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const studentId = parseInt(resolvedParams.id)
  const router = useRouter()
  
  const students = useStudentStore((state) => state.students)
  const updateManualScores = useStudentStore((state) => state.updateManualScores)
  const addPenalty = useStudentStore((state) => state.addPenalty)
  const removePenalty = useStudentStore((state) => state.removePenalty)
  const addRecoveryTask = useStudentStore((state) => state.addRecoveryTask)
  const completeRecoveryTask = useStudentStore((state) => state.completeRecoveryTask)
  const updateEmployment = useStudentStore((state) => state.updateEmployment)
  const addAchievement = useStudentStore((state) => state.addAchievement)
  const removeAchievement = useStudentStore((state) => state.removeAchievement)
  const updateTuitionStatus = useStudentStore((state) => state.updateTuitionStatus)
  const addAssignmentGrade = useStudentStore((state) => state.addAssignmentGrade)
  
  const student = students.find(s => s.id === studentId)
  
  // Form states for modals
  const [penaltyType, setPenaltyType] = useState<string>('light')
  const [penaltyReason, setPenaltyReason] = useState('')
  const [recoveryDescription, setRecoveryDescription] = useState('')
  const [recoveryPoints, setRecoveryPoints] = useState(5)
  const [recoveryDueDate, setRecoveryDueDate] = useState('')
  const [employmentType, setEmploymentType] = useState<string>('internship')
  const [employmentCompany, setEmploymentCompany] = useState('')
  const [employmentPosition, setEmploymentPosition] = useState('')
  const [employmentHours, setEmploymentHours] = useState(20)
  const [achievementType, setAchievementType] = useState<string>('competition')
  const [achievementTitle, setAchievementTitle] = useState('')
  const [achievementDescription, setAchievementDescription] = useState('')
  const [achievementPoints, setAchievementPoints] = useState(3)
  const [achievementDomain, setAchievementDomain] = useState('')

  // Assignment form
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false)
  const [moduleName, setModuleName] = useState('')
  const [assignmentScore, setAssignmentScore] = useState<number | ''>('')
  const [assignmentMax, setAssignmentMax] = useState<number | ''>('')
  const [assignmentIsLate, setAssignmentIsLate] = useState(false)
  const [assignmentIsPlagiarism, setAssignmentIsPlagiarism] = useState(false)
  const [assignmentDate, setAssignmentDate] = useState('')
  
  // Dialog states
  const [penaltyDialogOpen, setPenaltyDialogOpen] = useState(false)
  const [recoveryDialogOpen, setRecoveryDialogOpen] = useState(false)
  const [employmentDialogOpen, setEmploymentDialogOpen] = useState(false)
  const [achievementDialogOpen, setAchievementDialogOpen] = useState(false)
  
  if (!student) {
    return (
      <div className="p-6 lg:p-8">
        <div className="text-center py-12">
          <User className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
          <p className="text-muted-foreground">Talaba topilmadi</p>
          <Button variant="outline" className="mt-4" onClick={() => router.push('/dashboard/students')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Talabalarga qaytish
          </Button>
        </div>
      </div>
    )
  }
  
  const grades = mockAssignmentGrades[student.id] || []
  const academicPoints = calculateAcademicPoints(student.gpa)
  const attendancePoints = calculateAttendancePoints(student.attendanceRate)
  
  // Score breakdown for chart
  const scoreBreakdown = [
    { name: 'Akademik', value: academicPoints, max: 40, fill: '#3b82f6' },
    { name: 'Davomat', value: attendancePoints, max: 20, fill: '#10b981' },
    { name: 'Topshiriqlar', value: student.assignmentPoints, max: 15, fill: '#f59e0b' },
    { name: 'Faoliyat', value: student.activityPoints, max: 10, fill: '#8b5cf6' },
    { name: 'Tyutor', value: student.tutorEvaluation, max: 5, fill: '#ec4899' },
    { name: 'Madaniyat', value: student.corporateCulture, max: 10, fill: '#06b6d4' },
  ]

  const baseScore = calculateBaseScore(student)
  
  const handleAddPenalty = () => {
    const penaltyPoints = {
      light: -1,
      medium: -3,
      severe: -5,
      plagiarism: -15
    }
    
    addPenalty(student.id, {
      type: penaltyType as 'light' | 'medium' | 'severe' | 'plagiarism',
      reason: penaltyReason,
      points: penaltyPoints[penaltyType as keyof typeof penaltyPoints],
      date: new Date().toISOString().split('T')[0],
      isRecovered: false
    })
    
    toast.success('Jarima muvaffaqiyatli qo\'llanildi')
    setPenaltyDialogOpen(false)
    setPenaltyReason('')
  }
  
  const handleAddRecoveryTask = () => {
    addRecoveryTask(student.id, {
      description: recoveryDescription,
      pointsRecoverable: recoveryPoints,
      dueDate: recoveryDueDate
    })
    
    toast.success('Tiklash vazifasi yaratildi')
    setRecoveryDialogOpen(false)
    setRecoveryDescription('')
    setRecoveryDueDate('')
  }
  
  const handleUpdateEmployment = () => {
    const bonusPoints = {
      internship: Math.min(5, Math.round(employmentHours / 4)),
      part_time: Math.min(7, 5 + Math.round(employmentHours / 10)),
      full_time: Math.min(10, 7 + Math.round(employmentHours / 20))
    }
    
    updateEmployment(student.id, {
      companyName: employmentCompany,
      position: employmentPosition,
      type: employmentType as 'internship' | 'part_time' | 'full_time',
      hoursPerWeek: employmentHours,
      startDate: new Date().toISOString().split('T')[0],
      isItRelated: true,
      bonusPoints: bonusPoints[employmentType as keyof typeof bonusPoints]
    })
    
    toast.success('Ish holati yangilandi')
    setEmploymentDialogOpen(false)
    setEmploymentCompany('')
    setEmploymentPosition('')
  }
  
  const handleAddAchievement = () => {
    addAchievement(student.id, {
      type: achievementType as 'competition' | 'startup' | 'mentorship' | 'certificate' | 'volunteering' | 'pdp_role',
      title: achievementTitle,
      description: achievementDescription,
      domain: achievementDomain,
      points: achievementPoints,
      date: new Date().toISOString().split('T')[0]
    })
    
    toast.success('Yutuq muvaffaqiyatli qo\'shildi')
    setAchievementDialogOpen(false)
    setAchievementTitle('')
    setAchievementDescription('')
    setAchievementDomain('')
  }
  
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
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/students">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{student.fullName}</h1>
            <p className="text-muted-foreground">{student.studentCode}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {getStatusBadge(student.grantStatus)}
          <div className="text-right">
            <p className="text-2xl font-bold">{student.finalScore.toFixed(1)}</p>
            <p className="text-xs text-muted-foreground">Yakuniy ball</p>
          </div>
        </div>
      </div>
      
      {/* Alert for GPA < 80% */}
      {student.gpa < 80 && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900">
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
          <div>
            <p className="font-medium text-amber-800 dark:text-amber-200">Grant to&apos;xtatildi ogohlantirilishi</p>
            <p className="text-sm text-amber-600 dark:text-amber-400">
              Talabaning GPA 80% chegarasidan past. Grant to&apos;xtatildi.
            </p>
          </div>
        </div>
      )}
      
      {/* Tuition Elimination Alert */}
      {student.tuitionStatus.isEliminated && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/30">
          <XCircle className="h-5 w-5 text-destructive flex-shrink-0" />
          <div>
            <p className="font-medium text-destructive">GRANT TANLOVIDAN CHIQARILGAN</p>
            <p className="text-sm text-destructive/80">
              To&apos;lov muddati {student.tuitionStatus.overdueDays} kunga o&apos;tgan ({'-'}{student.tuitionStatus.deductedPoints} ball ayirilgan)
            </p>
          </div>
        </div>
      )}
      
      {/* Student Info & Score Overview */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Student Info Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Talaba ma&apos;lumotlari</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{student.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{student.phone}</span>
            </div>
            <div className="flex items-center gap-3">
              <BookOpen className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{student.groupName} - {student.course}-kurs</span>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Qabul: {student.admissionYear}</span>
            </div>
            
            <Separator />
            
            {/* Financial Status */}
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">To&apos;lov holati</Label>
              <div className="flex items-center justify-between">
                <span className="text-sm">To&apos;langan</span>
                <Switch 
                  checked={student.tuitionStatus.isPaid}
                  onCheckedChange={(checked) => {
                    updateTuitionStatus(student.id, checked, checked ? 0 : 45)
                    toast.success(checked ? 'To\'lov to\'langan deb belgilandi' : 'To\'lov muddati o\'tgan deb belgilandi')
                  }}
                />
              </div>
              {!student.tuitionStatus.isPaid && (
                <p className="text-xs text-destructive">
                  Muddati o&apos;tgan: {student.tuitionStatus.overdueDays} kun (-{student.tuitionStatus.deductedPoints} ball)
                </p>
              )}
            </div>
          </CardContent>
        </Card>
        
        {/* Score Card */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="h-5 w-5" />
                Ballar taqsimoti
            </CardTitle>
            <CardDescription>100 ballik tizim bonus va jarimalar bilan</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Radial Chart */}
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart
                    cx="50%"
                    cy="50%"
                    innerRadius="30%"
                    outerRadius="100%"
                      data={[{ value: baseScore, fill: '#3b82f6' }]}
                    startAngle={180}
                    endAngle={0}
                  >
                    <PolarAngleAxis
                      type="number"
                      domain={[0, 100]}
                      angleAxisId={0}
                      tick={false}
                    />
                    <RadialBar
                      background
                      dataKey="value"
                      cornerRadius={10}
                    />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="text-center -mt-16">
                  <p className="text-3xl font-bold">{baseScore.toFixed(1)}</p>
                  <p className="text-xs text-muted-foreground">Asosiy ball</p>
                </div>
              </div>
              
              {/* Score Breakdown */}
              <div className="space-y-3">
                {scoreBreakdown.map((item) => (
                  <div key={item.name} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{item.name}</span>
                      <span className="font-medium">{item.value.toFixed(1)} / {item.max}</span>
                    </div>
                    <Progress 
                      value={(item.value / item.max) * 100} 
                      className="h-2"
                      style={{ '--progress-color': item.fill } as React.CSSProperties}
                    />
                  </div>
                ))}
              </div>
            </div>
            
            {/* Modifiers Summary */}
            <div className="mt-6 pt-4 border-t grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-lg font-bold text-destructive">
                  {student.penalties.filter(p => !p.isRecovered).reduce((sum, p) => sum + p.points, 0)}
                </p>
                <p className="text-xs text-muted-foreground">Jarimalar</p>
              </div>
              <div>
                <p className="text-lg font-bold text-emerald-600">
                  +{student.recoveryTasks.filter(t => t.isVerified).reduce((sum, t) => sum + t.pointsRecovered, 0).toFixed(1)}
                </p>
                <p className="text-xs text-muted-foreground">Tiklangan</p>
              </div>
              <div>
                <p className="text-lg font-bold text-blue-600">
                  +{student.employmentBonus?.bonusPoints || 0}
                </p>
                <p className="text-xs text-muted-foreground">Ish bonusi</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Tabs for Detailed Sections */}
      <Tabs defaultValue="automated" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:w-auto lg:grid-cols-4">
          <TabsTrigger value="automated">Avtomatik</TabsTrigger>
          <TabsTrigger value="manual">Qo&apos;lda</TabsTrigger>
          <TabsTrigger value="bonus">Bonus va Jarima</TabsTrigger>
          <TabsTrigger value="achievements">Yutuqlar</TabsTrigger>
        </TabsList>
        
        {/* AUTOMATED DATA TAB */}
        <TabsContent value="automated" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Academic Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-blue-500" />
                  Akademik ko&apos;rsatkichlar
                </CardTitle>
                <CardDescription>Maksimum 40 ball - LMS dan faqat o&apos;qish</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground">GPA foizi</p>
                    <p className={`text-2xl font-bold ${student.gpa < 80 ? 'text-destructive' : ''}`}>
                      {student.gpa}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Olingan ball</p>
                    <p className="text-2xl font-bold">{academicPoints.toFixed(1)}</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Formula: Ball = (GPA% / 100) * 40
                </p>
                {student.gpa < 80 && (
                  <div className="flex items-center gap-2 p-2 bg-amber-50 dark:bg-amber-950/30 rounded text-amber-700 dark:text-amber-400 text-sm">
                    <AlertTriangle className="h-4 w-4" />
                    GPA 80% dan past - Grant to&apos;xtatildi
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Attendance */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="h-5 w-5 text-emerald-500" />
                  Davomat
                </CardTitle>
                <CardDescription>Maksimum 20 ball - LMS dan faqat o&apos;qish</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground">Davomat darajasi</p>
                    <p className="text-2xl font-bold">{student.attendanceRate}%</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Olingan ball</p>
                    <p className="text-2xl font-bold">{attendancePoints.toFixed(1)}</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Formula: Ball = (Davomat% / 100) * 20
                </p>
                <Progress value={student.attendanceRate} className="h-2" />
              </CardContent>
            </Card>
          </div>
          
          {/* Assignment Grades Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Topshiriq baholari
              </CardTitle>
              <div className="flex items-center gap-2">
                <CardDescription>LMS dan avtomatik baholar</CardDescription>
                <Dialog open={assignmentDialogOpen} onOpenChange={setAssignmentDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="icon"><Plus className="h-4 w-4" /></Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Yangi topshiriq qo'shish</DialogTitle>
                      <DialogDescription>Topshiriq nomi, olingan ball va sanani kiriting</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2 py-2">
                      <Label>Modul nomi</Label>
                      <Input value={moduleName} onChange={(e) => setModuleName(e.target.value)} />
                      <Label>Ball</Label>
                      <Input type="number" value={assignmentScore === '' ? '' : String(assignmentScore)} onChange={(e) => setAssignmentScore(e.target.value === '' ? '' : Number(e.target.value))} />
                      <Label>Maksimum ball</Label>
                      <Input type="number" value={assignmentMax === '' ? '' : String(assignmentMax)} onChange={(e) => setAssignmentMax(e.target.value === '' ? '' : Number(e.target.value))} />
                      <Label>Topshirish sanasi</Label>
                      <Input type="date" value={assignmentDate} onChange={(e) => setAssignmentDate(e.target.value)} />
                      <div className="flex gap-2 items-center">
                        <input id="late" type="checkbox" checked={assignmentIsLate} onChange={(e) => setAssignmentIsLate(e.target.checked)} />
                        <Label htmlFor="late">Kech topshirilgan</Label>
                        <input id="plag" type="checkbox" checked={assignmentIsPlagiarism} onChange={(e) => setAssignmentIsPlagiarism(e.target.checked)} />
                        <Label htmlFor="plag">Plagiat</Label>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setAssignmentDialogOpen(false)}>Bekor</Button>
                      <Button onClick={() => {
                        if (!moduleName || assignmentScore === '' || assignmentMax === '') {
                          toast.error('Iltimos barcha maydonlarni to' + "'" + 'ldiring')
                          return
                        }
                        addAssignmentGrade(student.id, {
                          moduleName,
                          score: Number(assignmentScore),
                          maxScore: Number(assignmentMax),
                          isLate: assignmentIsLate,
                          isPlagiarism: assignmentIsPlagiarism,
                          submissionDate: assignmentDate || new Date().toISOString().split('T')[0]
                        })
                        toast.success('Topshiriq qo\'shildi')
                        setAssignmentDialogOpen(false)
                        setModuleName('')
                        setAssignmentScore('')
                        setAssignmentMax('')
                        setAssignmentDate('')
                        setAssignmentIsLate(false)
                        setAssignmentIsPlagiarism(false)
                      }}>Qo'shish</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Modul</TableHead>
                    <TableHead className="text-center">Ball</TableHead>
                    <TableHead className="text-center">Holat</TableHead>
                    <TableHead>Topshirish sanasi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {grades.map((grade) => (
                    <TableRow key={grade.id}>
                      <TableCell className="font-medium">{grade.moduleName}</TableCell>
                      <TableCell className="text-center">
                        <span className={grade.isPlagiarism ? 'text-destructive line-through' : ''}>
                          {grade.score}/{grade.maxScore}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        {grade.isPlagiarism ? (
                          <Badge variant="destructive">Plagiat</Badge>
                        ) : grade.isLate ? (
                          <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">Kech</Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">O&apos;z vaqtida</Badge>
                        )}
                      </TableCell>
                      <TableCell>{grade.submissionDate}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* MANUAL DATA TAB */}
        <TabsContent value="manual" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Assignments & Projects */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-5 w-5 text-amber-500" />
                  Topshiriqlar va Loyihalar
                </CardTitle>
                <CardDescription>Maksimum 15 ball - Admin boshqaradi</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Joriy ball</span>
                    <span className="font-bold">{student.assignmentPoints} / 15</span>
                  </div>
                  <Slider
                    value={[student.assignmentPoints]}
                    max={15}
                    step={1}
                    onValueChange={(value) => {
                      updateManualScores(student.id, { assignmentPoints: value[0] })
                      toast.success('Topshiriq balli yangilandi')
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Asosiy modullarni baholash: ITS, Dasturlash, Web Development
                </p>
              </CardContent>
            </Card>
            
            {/* Activity & Certificates */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Award className="h-5 w-5 text-purple-500" />
                  Faoliyat va Sertifikatlar
                </CardTitle>
                <CardDescription>Maksimum 10 ball - Admin boshqaradi</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Joriy ball</span>
                    <span className="font-bold">{student.activityPoints} / 10</span>
                  </div>
                  <Slider
                    value={[student.activityPoints]}
                    max={10}
                    step={1}
                    onValueChange={(value) => {
                      updateManualScores(student.id, { activityPoints: value[0] })
                      toast.success('Faoliyat balli yangilandi')
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Musobaqalar, startaplar, mentorlik, sertifikatlar
                </p>
              </CardContent>
            </Card>
            
            {/* Tutor Evaluation */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Star className="h-5 w-5 text-pink-500" />
                  Tyutor bahosi
                </CardTitle>
                <CardDescription>Maksimum 5 ball - Admin/Tyutor kiritadi</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Joriy ball</span>
                    <span className="font-bold">{student.tutorEvaluation} / 5</span>
                  </div>
                  <Slider
                    value={[student.tutorEvaluation]}
                    max={5}
                    step={1}
                    onValueChange={(value) => {
                      updateManualScores(student.id, { tutorEvaluation: value[0] })
                      toast.success('Tyutor bahosi yangilandi')
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Korporativ madaniyat, tadbirlar, soft skills, yotoqxona intizomi
                </p>
              </CardContent>
            </Card>
            
            {/* Corporate Culture */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="h-5 w-5 text-cyan-500" />
                  Korporativ madaniyat va Intizom
                </CardTitle>
                <CardDescription>Maksimum 10 ball - Admin kiritadi</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Joriy ball</span>
                    <span className="font-bold">{student.corporateCulture} / 10</span>
                  </div>
                  <Slider
                    value={[student.corporateCulture]}
                    max={10}
                    step={1}
                    onValueChange={(value) => {
                      updateManualScores(student.id, { corporateCulture: value[0] })
                      toast.success('Korporativ madaniyat balli yangilandi')
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Akademik halollik, kiyim-kechak qoidalari, dars xulqi
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* BONUS & PENALTY TAB */}
        <TabsContent value="bonus" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Penalties Section */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-destructive" />
                      Ma&apos;muriy jarimalar
                    </CardTitle>
                    <CardDescription>Maksimum -20 ball ayirish</CardDescription>
                  </div>
                  <Dialog open={penaltyDialogOpen} onOpenChange={setPenaltyDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline">
                        <Plus className="h-4 w-4 mr-1" />
                        Qo&apos;shish
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Jarima qo&apos;shish</DialogTitle>
                        <DialogDescription>
                          Talabaga ma&apos;muriy jarima qo&apos;llash
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Jarima turi</Label>
                          <Select value={penaltyType} onValueChange={setPenaltyType}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="light">Yengil (-1 ball)</SelectItem>
                              <SelectItem value="medium">O&apos;rtacha (-3 ball)</SelectItem>
                              <SelectItem value="severe">Og&apos;ir (-5 ball)</SelectItem>
                              <SelectItem value="plagiarism">Plagiat (-15 ball)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Sabab</Label>
                          <Input 
                            value={penaltyReason}
                            onChange={(e) => setPenaltyReason(e.target.value)}
                            placeholder="Qoidabuzarlikni tavsiflang..."
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button onClick={handleAddPenalty} disabled={!penaltyReason}>
                          Jarimani qo&apos;llash
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {student.penalties.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Jarimalar qayd etilmagan
                  </p>
                ) : (
                  <div className="space-y-3">
                    {student.penalties.map((penalty) => (
                      <div 
                        key={penalty.id}
                        className={`flex items-center justify-between p-3 rounded-lg border ${
                          penalty.isRecovered 
                            ? 'bg-muted/30 opacity-60' 
                            : 'bg-destructive/5 border-destructive/20'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge variant={penalty.isRecovered ? 'secondary' : 'destructive'} className="text-xs">
                              {penalty.type === 'light' ? 'Yengil' : 
                               penalty.type === 'medium' ? 'O\'rtacha' :
                               penalty.type === 'severe' ? 'Og\'ir' : 'Plagiat'}
                            </Badge>
                            <span className="font-mono text-sm font-bold text-destructive">
                              {penalty.points}
                            </span>
                          </div>
                          <p className="text-sm mt-1">{penalty.reason}</p>
                          <p className="text-xs text-muted-foreground">{penalty.date}</p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => {
                            removePenalty(student.id, penalty.id)
                            toast.success('Jarima o\'chirildi')
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Recovery Tasks */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      <RefreshCw className="h-5 w-5 text-emerald-500" />
                      Tiklash vazifalari
                    </CardTitle>
                    <CardDescription>Yo&apos;qotilgan jarima ballarining 50% ini tiklash</CardDescription>
                  </div>
                  <Dialog open={recoveryDialogOpen} onOpenChange={setRecoveryDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline">
                        <Plus className="h-4 w-4 mr-1" />
                        Qo&apos;shish
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Tiklash vazifasi qo&apos;shish</DialogTitle>
                        <DialogDescription>
                          Talaba jarima ballarini tiklashi uchun vazifa yarating
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Vazifa tavsifi</Label>
                          <Input 
                            value={recoveryDescription}
                            onChange={(e) => setRecoveryDescription(e.target.value)}
                            placeholder="Tiklash vazifasini tavsiflang..."
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Tiklanadigan ball (Maks {recoveryPoints})</Label>
                          <Slider
                            value={[recoveryPoints]}
                            max={10}
                            step={1}
                            onValueChange={(value) => setRecoveryPoints(value[0])}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Muddat</Label>
                          <Input 
                            type="date"
                            value={recoveryDueDate}
                            onChange={(e) => setRecoveryDueDate(e.target.value)}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button onClick={handleAddRecoveryTask} disabled={!recoveryDescription || !recoveryDueDate}>
                          Vazifa yaratish
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {student.recoveryTasks.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Tiklash vazifalari yo&apos;q
                  </p>
                ) : (
                  <div className="space-y-3">
                    {student.recoveryTasks.map((task) => (
                      <div 
                        key={task.id}
                        className={`p-3 rounded-lg border ${
                          task.isVerified 
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900' 
                            : 'bg-muted/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <Badge variant={task.isVerified ? 'default' : 'secondary'} className={task.isVerified ? 'bg-emerald-500' : ''}>
                            {task.isVerified ? 'Tasdiqlangan' : task.isCompleted ? 'Bajarilgan' : 'Kutilmoqda'}
                          </Badge>
                          <span className="text-sm font-mono font-bold text-emerald-600">
                            +{task.pointsRecovered || task.pointsRecoverable * 0.5}
                          </span>
                        </div>
                        <p className="text-sm mt-2">{task.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">Muddat: {task.dueDate}</p>
                        {!task.isVerified && (
                          <Button 
                            size="sm" 
                            className="mt-2"
                            onClick={() => {
                              completeRecoveryTask(student.id, task.id, task.pointsRecoverable * 0.5)
                              toast.success('Tiklash vazifasi tasdiqlandi')
                            }}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Bajarilganini tasdiqlash
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          
          {/* Employment Bonus */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-blue-500" />
                    Ish bonusi
                  </CardTitle>
                  <CardDescription>Tenglik buzuvchi bonus: Amaliyot 0-5, Yarim stavka 5-7, To&apos;liq stavka 7-10 ball</CardDescription>
                </div>
                <Dialog open={employmentDialogOpen} onOpenChange={setEmploymentDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline">
                      {student.employmentBonus ? 'Yangilash' : 'Qo\'shish'}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Ish holati</DialogTitle>
                      <DialogDescription>
                        Talabaning ish ma&apos;lumotlarini qo&apos;shing yoki yangilang
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Ish turi</Label>
                        <Select value={employmentType} onValueChange={setEmploymentType}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="internship">Amaliyot (0-5 ball)</SelectItem>
                            <SelectItem value="part_time">Yarim stavka (5-7 ball)</SelectItem>
                            <SelectItem value="full_time">To&apos;liq stavka IT (7-10 ball)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Kompaniya nomi</Label>
                        <Input 
                          value={employmentCompany}
                          onChange={(e) => setEmploymentCompany(e.target.value)}
                          placeholder="Kompaniya nomi..."
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Lavozim</Label>
                        <Input 
                          value={employmentPosition}
                          onChange={(e) => setEmploymentPosition(e.target.value)}
                          placeholder="Ish unvoni..."
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Haftasiga soatlar: {employmentHours}</Label>
                        <Slider
                          value={[employmentHours]}
                          min={10}
                          max={45}
                          step={1}
                          onValueChange={(value) => setEmploymentHours(value[0])}
                        />
                      </div>
                    </div>
                    <DialogFooter className="gap-2">
                      {student.employmentBonus && (
                        <Button 
                          variant="destructive"
                          onClick={() => {
                            updateEmployment(student.id, null)
                            setEmploymentDialogOpen(false)
                            toast.success('Ish holati o\'chirildi')
                          }}
                        >
                          O&apos;chirish
                        </Button>
                      )}
                      <Button onClick={handleUpdateEmployment} disabled={!employmentCompany || !employmentPosition}>
                        Saqlash
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {student.employmentBonus ? (
                <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-900">
                  <div>
                    <p className="font-medium">{student.employmentBonus.companyName}</p>
                    <p className="text-sm text-muted-foreground">{student.employmentBonus.position}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary">
                        {student.employmentBonus.type === 'internship' ? 'Amaliyot' :
                         student.employmentBonus.type === 'part_time' ? 'Yarim stavka' : 'To\'liq stavka'}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{student.employmentBonus.hoursPerWeek} soat/hafta</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">+{student.employmentBonus.bonusPoints}</p>
                    <p className="text-xs text-muted-foreground">bonus ball</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Ish qayd etilmagan
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* ACHIEVEMENTS TAB */}
        <TabsContent value="achievements" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Award className="h-5 w-5 text-amber-500" />
                    Yutuqlar va Sertifikatlar
                  </CardTitle>
                  <CardDescription>Musobaqalar, startaplar, mentorlik, sertifikatlar va boshqalar</CardDescription>
                </div>
                <Dialog open={achievementDialogOpen} onOpenChange={setAchievementDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-1" />
                      Yutuq qo&apos;shish
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Yutuq qo&apos;shish</DialogTitle>
                      <DialogDescription>
                        Yangi yutuq yoki sertifikatni qayd eting
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Turi</Label>
                        <Select value={achievementType} onValueChange={setAchievementType}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="competition">Musobaqa (1-3 ball)</SelectItem>
                            <SelectItem value="startup">Startap (7 ballgacha)</SelectItem>
                            <SelectItem value="mentorship">Mentorlik (3 ballgacha)</SelectItem>
                            <SelectItem value="certificate">Sertifikat (2-5 ball)</SelectItem>
                            <SelectItem value="volunteering">Ko&apos;ngillilik (1-2 ball)</SelectItem>
                            <SelectItem value="pdp_role">PDP Ekotizim roli (2-4 ball)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Sarlavha</Label>
                        <Input 
                          value={achievementTitle}
                          onChange={(e) => setAchievementTitle(e.target.value)}
                          placeholder="Yutuq sarlavhasi..."
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Yo'nalish / Domena</Label>
                        <Input
                          value={achievementDomain}
                          onChange={(e) => setAchievementDomain(e.target.value)}
                          placeholder="Masalan: Web, Data Science, Cloud..."
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Tavsif</Label>
                        <Input 
                          value={achievementDescription}
                          onChange={(e) => setAchievementDescription(e.target.value)}
                          placeholder="Qisqacha tavsif..."
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Ball: {achievementPoints}</Label>
                        <Slider
                          value={[achievementPoints]}
                          min={1}
                          max={7}
                          step={1}
                          onValueChange={(value) => setAchievementPoints(value[0])}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleAddAchievement} disabled={!achievementTitle}>
                        Yutuq qo&apos;shish
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {student.achievements.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Hali yutuqlar qayd etilmagan
                </p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {student.achievements.map((achievement) => (
                    <div 
                      key={achievement.id}
                      className="p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                          <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline" className="text-xs capitalize">
                              {achievement.type === 'competition' ? 'Musobaqa' :
                               achievement.type === 'startup' ? 'Startap' :
                               achievement.type === 'mentorship' ? 'Mentorlik' :
                               achievement.type === 'certificate' ? 'Sertifikat' :
                               achievement.type === 'volunteering' ? 'Ko\'ngillilik' : 'PDP roli'}
                            </Badge>
                            <Badge 
                              variant={achievement.status === 'approved' ? 'default' : 'secondary'}
                              className={achievement.status === 'approved' ? 'bg-emerald-500' : ''}
                            >
                              {achievement.status === 'approved' ? 'Tasdiqlangan' : 
                               achievement.status === 'pending' ? 'Kutilmoqda' : 'Rad etilgan'}
                            </Badge>
                            {achievement.domain && (
                              <p className="text-xs text-muted-foreground ml-2">{achievement.domain}</p>
                            )}
                          </div>
                          <p className="font-medium">{achievement.title}</p>
                          <p className="text-sm text-muted-foreground">{achievement.description}</p>
                          <p className="text-xs text-muted-foreground mt-1">{achievement.date}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-emerald-600">+{achievement.points}</span>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => {
                              removeAchievement(student.id, achievement.id)
                              toast.success('Yutuq o\'chirildi')
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Points Reference Guide */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Yutuq ballari ma&apos;lumotnomasi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 text-sm">
                <div className="space-y-2">
                  <p className="font-medium">Musobaqalar</p>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Qatnashuvchi: 1 ball</li>
                    <li>G&apos;olib: 3 ballgacha</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <p className="font-medium">Startaplar</p>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Faol loyiha: 7 ballgacha</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <p className="font-medium">Mentorlik</p>
                  <ul className="text-muted-foreground space-y-1">
                    <li>3+ talabaga repetitorlik: 3 ballgacha</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <p className="font-medium">Sertifikatlar</p>
                  <ul className="text-muted-foreground space-y-1">
                    <li>PDP Academy Online: 2 ball</li>
                    <li>PDP Academy Offline: 3 ball</li>
                    <li>Milliy IT: 2 ball</li>
                    <li>IELTS/Til: 5 ballgacha</li>
                    <li>Xalqaro Tech: 5 ball</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <p className="font-medium">Ko&apos;ngillilik</p>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Soft Skills/Networking: 1-2 ball</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <p className="font-medium">PDP Ekotizimi</p>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Loyiha a&apos;zosi: 2 ball</li>
                    <li>Assistent: 3 ball</li>
                    <li>Strategik Assistent: 4 ballgacha</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
