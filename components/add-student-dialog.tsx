'use client'

import { useState } from 'react'
import { useStudentStore } from '@/lib/store'
import { mockGroups, type Student } from '@/lib/mock-data'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { UserPlus } from 'lucide-react'

interface AddStudentDialogProps {
  children?: React.ReactNode
}

export function AddStudentDialog({ children }: AddStudentDialogProps) {
  const [open, setOpen] = useState(false)
  const addStudent = useStudentStore((state) => state.addStudent)
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    groupId: '',
    course: '' as '' | '1' | '2',
    semester: '' as '' | '1' | '2',
    admissionYear: new Date().getFullYear().toString(),
    gpa: '85',
    attendanceRate: '90',
  })
  
  const [errors, setErrors] = useState<Record<string, string>>({})
  
  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'To\'liq ism kiritilishi shart'
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email kiritilishi shart'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Noto\'g\'ri email formati'
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Telefon raqam kiritilishi shart'
    }
    
    if (!formData.groupId) {
      newErrors.groupId = 'Guruh tanlanishi shart'
    }
    
    if (!formData.course) {
      newErrors.course = 'Kurs tanlanishi shart'
    }
    
    if (!formData.semester) {
      newErrors.semester = 'Semestr tanlanishi shart'
    }
    
    const gpa = parseFloat(formData.gpa)
    if (isNaN(gpa) || gpa < 0 || gpa > 100) {
      newErrors.gpa = 'GPA 0 va 100 orasida bo\'lishi kerak'
    }
    
    const attendance = parseFloat(formData.attendanceRate)
    if (isNaN(attendance) || attendance < 0 || attendance > 100) {
      newErrors.attendanceRate = 'Davomat 0 va 100 orasida bo\'lishi kerak'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }
  
  const generateStudentCode = () => {
    const year = formData.admissionYear
    const random = Math.floor(Math.random() * 900) + 100
    return `STU-${year}-${random}`
  }
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }
    
    const selectedGroup = mockGroups.find(g => g.id.toString() === formData.groupId)
    
    const newStudent: Omit<Student, 'id' | 'finalScore' | 'grantStatus'> = {
      fullName: formData.fullName.trim(),
      studentCode: generateStudentCode(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      groupId: parseInt(formData.groupId),
      groupName: selectedGroup?.name || '',
      course: parseInt(formData.course) as 1 | 2,
      semester: parseInt(formData.semester) as 1 | 2,
      admissionYear: parseInt(formData.admissionYear),
      gpa: parseFloat(formData.gpa),
      attendanceRate: parseFloat(formData.attendanceRate),
      assignmentPoints: 0,
      activityPoints: 0,
      tutorEvaluation: 0,
      corporateCulture: 0,
      penalties: [],
      recoveryTasks: [],
      employmentBonus: null,
      tuitionStatus: {
        isPaid: true,
        overdueDays: 0,
        deductedPoints: 0,
        isEliminated: false,
      },
      achievements: [],
    }
    
    addStudent(newStudent)
    
    toast.success('Talaba muvaffaqiyatli qo\'shildi', {
      description: `${newStudent.fullName} (${newStudent.studentCode}) tizimga qo\'shildi.`,
    })
    
    // Reset form
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      groupId: '',
      course: '',
      semester: '',
      admissionYear: new Date().getFullYear().toString(),
      gpa: '85',
      attendanceRate: '90',
    })
    setErrors({})
    setOpen(false)
  }
  
  const handleGroupChange = (groupId: string) => {
    const selectedGroup = mockGroups.find(g => g.id.toString() === groupId)
    setFormData(prev => ({
      ...prev,
      groupId,
      course: selectedGroup ? selectedGroup.course.toString() as '1' | '2' : prev.course
    }))
  }
  
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button>
            <UserPlus className="h-4 w-4 mr-2" />
            Talaba qo&apos;shish
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Yangi talaba qo&apos;shish</DialogTitle>
          <DialogDescription>
            Grant boshqaruv tizimiga yangi talaba qo&apos;shing. Quyidagi kerakli ma&apos;lumotlarni to&apos;ldiring.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {/* Full Name */}
            <div className="grid gap-2">
              <Label htmlFor="fullName">To&apos;liq ism *</Label>
              <Input
                id="fullName"
                placeholder="To'liq ismni kiriting"
                value={formData.fullName}
                onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                className={errors.fullName ? 'border-destructive' : ''}
              />
              {errors.fullName && (
                <p className="text-xs text-destructive">{errors.fullName}</p>
              )}
            </div>
            
            {/* Email */}
            <div className="grid gap-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                placeholder="talaba@edu.uz"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className={errors.email ? 'border-destructive' : ''}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email}</p>
              )}
            </div>
            
            {/* Phone */}
            <div className="grid gap-2">
              <Label htmlFor="phone">Telefon *</Label>
              <Input
                id="phone"
                placeholder="+998901234567"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                className={errors.phone ? 'border-destructive' : ''}
              />
              {errors.phone && (
                <p className="text-xs text-destructive">{errors.phone}</p>
              )}
            </div>
            
            {/* Group */}
            <div className="grid gap-2">
              <Label htmlFor="group">Guruh *</Label>
              <Select value={formData.groupId} onValueChange={handleGroupChange}>
                <SelectTrigger className={errors.groupId ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Guruhni tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {mockGroups.map((group) => (
                    <SelectItem key={group.id} value={group.id.toString()}>
                      {group.name} ({group.course}-kurs)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.groupId && (
                <p className="text-xs text-destructive">{errors.groupId}</p>
              )}
            </div>
            
            {/* Course & Semester Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="course">Kurs *</Label>
                <Select 
                  value={formData.course} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, course: value as '1' | '2' }))}
                >
                  <SelectTrigger className={errors.course ? 'border-destructive' : ''}>
                    <SelectValue placeholder="Tanlang" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1-kurs</SelectItem>
                    <SelectItem value="2">2-kurs</SelectItem>
                  </SelectContent>
                </Select>
                {errors.course && (
                  <p className="text-xs text-destructive">{errors.course}</p>
                )}
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="semester">Semestr *</Label>
                <Select 
                  value={formData.semester} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, semester: value as '1' | '2' }))}
                >
                  <SelectTrigger className={errors.semester ? 'border-destructive' : ''}>
                    <SelectValue placeholder="Tanlang" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1-semestr</SelectItem>
                    <SelectItem value="2">2-semestr</SelectItem>
                  </SelectContent>
                </Select>
                {errors.semester && (
                  <p className="text-xs text-destructive">{errors.semester}</p>
                )}
              </div>
            </div>
            
            {/* GPA & Attendance Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="gpa">Boshlang&apos;ich GPA (%) *</Label>
                <Input
                  id="gpa"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="85"
                  value={formData.gpa}
                  onChange={(e) => setFormData(prev => ({ ...prev, gpa: e.target.value }))}
                  className={errors.gpa ? 'border-destructive' : ''}
                />
                {errors.gpa && (
                  <p className="text-xs text-destructive">{errors.gpa}</p>
                )}
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="attendance">Davomat (%) *</Label>
                <Input
                  id="attendance"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="90"
                  value={formData.attendanceRate}
                  onChange={(e) => setFormData(prev => ({ ...prev, attendanceRate: e.target.value }))}
                  className={errors.attendanceRate ? 'border-destructive' : ''}
                />
                {errors.attendanceRate && (
                  <p className="text-xs text-destructive">{errors.attendanceRate}</p>
                )}
              </div>
            </div>
            
            {/* Admission Year */}
            <div className="grid gap-2">
              <Label htmlFor="admissionYear">Qabul yili</Label>
              <Input
                id="admissionYear"
                type="number"
                min="2020"
                max="2030"
                value={formData.admissionYear}
                onChange={(e) => setFormData(prev => ({ ...prev, admissionYear: e.target.value }))}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Bekor qilish
            </Button>
            <Button type="submit">
              <UserPlus className="h-4 w-4 mr-2" />
              Talaba qo&apos;shish
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
