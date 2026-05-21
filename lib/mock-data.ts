// Mock data for EduMetric CRM
// This data simulates what would come from the backend API

export interface Student {
  id: number
  fullName: string
  studentCode: string
  email: string
  phone: string
  avatarUrl?: string
  groupId: number
  groupName: string
  course: 1 | 2 // 1st Year or 2nd Year
  semester: 1 | 2
  admissionYear: number
  
  // Automated Data (from LMS)
  gpa: number // percentage
  attendanceRate: number // percentage
  
  // Manual Data (Admin managed)
  assignmentPoints: number // max 15
  activityPoints: number // max 10
  tutorEvaluation: number // max 5
  corporateCulture: number // max 10
  
  // Bonus & Penalty
  penalties: Penalty[]
  recoveryTasks: RecoveryTask[]
  employmentBonus: Employment | null
  tuitionStatus: TuitionStatus
  
  // Certificates & Achievements
  achievements: Achievement[]
  
  // Computed
  grantStatus: 'retained' | 'suspended' | 'eliminated'
  finalScore: number // with bonuses/penalties
}

export interface Penalty {
  id: number
  type: 'light' | 'medium' | 'severe' | 'plagiarism'
  reason: string
  points: number // negative value
  date: string
  isRecovered: boolean
}

export interface RecoveryTask {
  id: number
  description: string
  pointsRecoverable: number
  dueDate: string
  isCompleted: boolean
  isVerified: boolean
  pointsRecovered: number
}

export interface Employment {
  id: number
  companyName: string
  position: string
  type: 'internship' | 'part_time' | 'full_time'
  hoursPerWeek: number
  startDate: string
  isItRelated: boolean
  bonusPoints: number // 0-5 internship, 5-7 part-time, 7-10 full-time
}

export interface TuitionStatus {
  isPaid: boolean
  dueDate?: string
  overdueDays: number
  deductedPoints: number // -2 per week overdue
  isEliminated: boolean // > 30 days overdue
}

export interface Achievement {
  id: number
  type: 'competition' | 'startup' | 'mentorship' | 'certificate' | 'volunteering' | 'pdp_role'
  title: string
  description: string
  points: number
  date: string
  status: 'pending' | 'approved' | 'rejected'
  domain?: string
}

export interface AssignmentGrade {
  id: number
  moduleName: string
  score: number
  maxScore: number
  isLate: boolean
  isPlagiarism: boolean
  submissionDate: string
}

// Calculate base score points
export function calculateAcademicPoints(gpa: number): number {
  return (gpa / 100) * 40
}

export function calculateAttendancePoints(attendance: number): number {
  return (attendance / 100) * 20
}

export function calculateBaseScore(student: Student): number {
  const academicPoints = calculateAcademicPoints(student.gpa)
  const attendancePoints = calculateAttendancePoints(student.attendanceRate)
  
  return Math.min(100, 
    academicPoints + 
    attendancePoints + 
    student.assignmentPoints + 
    student.activityPoints + 
    student.tutorEvaluation + 
    student.corporateCulture
  )
}

export function calculateFinalScore(student: Student): number {
  let score = calculateBaseScore(student)
  
  // Apply penalties
  const totalPenalties = student.penalties
    .filter(p => !p.isRecovered)
    .reduce((sum, p) => sum + p.points, 0)
  
  // Apply recovery
  const totalRecovered = student.recoveryTasks
    .filter(t => t.isVerified)
    .reduce((sum, t) => sum + t.pointsRecovered, 0)
  
  // Apply employment bonus
  const employmentBonus = student.employmentBonus?.bonusPoints || 0
  
  // Apply tuition deduction
  const tuitionDeduction = student.tuitionStatus.deductedPoints
  
  return Math.max(0, score + totalPenalties + totalRecovered + employmentBonus - tuitionDeduction)
}

export function getGrantStatus(student: Student): 'retained' | 'suspended' | 'eliminated' {
  if (student.tuitionStatus.isEliminated) return 'eliminated'
  if (student.gpa < 80) return 'suspended'
  return 'retained'
}

// Mock Students Data
export const mockStudents: Student[] = [
  {
    id: 1,
    fullName: 'Aziz Karimov',
    studentCode: 'STU-2024-001',
    email: 'aziz.karimov@edu.uz',
    phone: '+998901234567',
    groupId: 1,
    groupName: 'CS-101',
    course: 1,
    semester: 2,
    admissionYear: 2024,
    gpa: 92,
    attendanceRate: 95,
    assignmentPoints: 14,
    activityPoints: 8,
    tutorEvaluation: 5,
    corporateCulture: 9,
    penalties: [],
    recoveryTasks: [],
    employmentBonus: {
      id: 1,
      companyName: 'Texnopark',
      position: 'Junior Developer Intern',
      type: 'internship',
      hoursPerWeek: 20,
      startDate: '2024-06-01',
      isItRelated: true,
      bonusPoints: 4
    },
    tuitionStatus: {
      isPaid: true,
      overdueDays: 0,
      deductedPoints: 0,
      isEliminated: false
    },
    achievements: [
      { id: 1, type: 'competition', title: 'Hackathon Winner', description: 'First place at University Hackathon 2024', points: 3, date: '2024-11-15', status: 'approved' },
      { id: 2, type: 'certificate', title: 'AWS Cloud Practitioner', description: 'International Tech Certification', points: 5, date: '2024-10-20', status: 'approved' }
    ],
    grantStatus: 'retained',    finalScore: 0
  },
  {
    id: 2,
    fullName: 'Malika Rustamova',
    studentCode: 'STU-2024-002',
    email: 'malika.rustamova@edu.uz',
    phone: '+998901234568',
    groupId: 1,
    groupName: 'CS-101',
    course: 1,
    semester: 2,
    admissionYear: 2024,
    gpa: 88,
    attendanceRate: 92,
    assignmentPoints: 13,
    activityPoints: 9,
    tutorEvaluation: 4,
    corporateCulture: 8,
    penalties: [
      { id: 1, type: 'light', reason: 'Late assignment submission', points: -1, date: '2024-12-01', isRecovered: true }
    ],
    recoveryTasks: [
      { id: 1, description: 'Complete extra assignment', pointsRecoverable: 1, dueDate: '2024-12-15', isCompleted: true, isVerified: true, pointsRecovered: 0.5 }
    ],
    employmentBonus: null,
    tuitionStatus: {
      isPaid: true,
      overdueDays: 0,
      deductedPoints: 0,
      isEliminated: false
    },
    achievements: [
      { id: 3, type: 'mentorship', title: 'Peer Tutoring', description: 'Tutored 3 junior students in Programming', points: 3, date: '2024-11-01', status: 'approved' },
      { id: 4, type: 'volunteering', title: 'IT Conference Volunteer', description: 'Helped organize national IT conference', points: 2, date: '2024-10-10', status: 'approved' }
    ],
    grantStatus: 'retained',    finalScore: 0
  },
  {
    id: 3,
    fullName: 'Bobur Toshmatov',
    studentCode: 'STU-2024-003',
    email: 'bobur.toshmatov@edu.uz',
    phone: '+998901234569',
    groupId: 2,
    groupName: 'CS-102',
    course: 1,
    semester: 2,
    admissionYear: 2024,
    gpa: 75, // Below 80% - Grant Suspended
    attendanceRate: 78,
    assignmentPoints: 10,
    activityPoints: 5,
    tutorEvaluation: 3,
    corporateCulture: 6,
    penalties: [
      { id: 2, type: 'medium', reason: 'Missed 3 consecutive classes', points: -3, date: '2024-11-20', isRecovered: false }
    ],
    recoveryTasks: [],
    employmentBonus: null,
    tuitionStatus: {
      isPaid: true,
      overdueDays: 0,
      deductedPoints: 0,
      isEliminated: false
    },
    achievements: [
      { id: 5, type: 'certificate', title: 'PDP Academy Online', description: 'Completed Python course', points: 2, date: '2024-09-15', status: 'approved' }
    ],
    grantStatus: 'suspended',    finalScore: 0
  },
  {
    id: 4,
    fullName: 'Dilnoza Saidova',
    studentCode: 'STU-2023-004',
    email: 'dilnoza.saidova@edu.uz',
    phone: '+998901234570',
    groupId: 3,
    groupName: 'CS-201',
    course: 2,
    semester: 1,
    admissionYear: 2023,
    gpa: 95,
    attendanceRate: 98,
    assignmentPoints: 15,
    activityPoints: 10,
    tutorEvaluation: 5,
    corporateCulture: 10,
    penalties: [],
    recoveryTasks: [],
    employmentBonus: {
      id: 2,
      companyName: 'UzDev Solutions',
      position: 'Part-time Frontend Developer',
      type: 'part_time',
      hoursPerWeek: 24,
      startDate: '2024-03-01',
      isItRelated: true,
      bonusPoints: 6
    },
    tuitionStatus: {
      isPaid: true,
      overdueDays: 0,
      deductedPoints: 0,
      isEliminated: false
    },
    achievements: [
      { id: 6, type: 'startup', title: 'EduApp Startup', description: 'Co-founded educational mobile app', points: 7, date: '2024-08-01', status: 'approved' },
      { id: 7, type: 'competition', title: 'National Olympiad', description: 'Bronze medal in IT Olympiad', points: 3, date: '2024-05-15', status: 'approved' },
      { id: 8, type: 'pdp_role', title: 'Strategic Assistant', description: 'Strategic Assistant at PDP Ecosystem', points: 4, date: '2024-01-10', status: 'approved' }
    ],
    grantStatus: 'retained',    finalScore: 0
  },
  {
    id: 5,
    fullName: 'Sardor Yusupov',
    studentCode: 'STU-2023-005',
    email: 'sardor.yusupov@edu.uz',
    phone: '+998901234571',
    groupId: 3,
    groupName: 'CS-201',
    course: 2,
    semester: 1,
    admissionYear: 2023,
    gpa: 82,
    attendanceRate: 85,
    assignmentPoints: 11,
    activityPoints: 6,
    tutorEvaluation: 4,
    corporateCulture: 7,
    penalties: [
      { id: 3, type: 'severe', reason: 'Academic dishonesty - copying code', points: -10, date: '2024-10-05', isRecovered: false }
    ],
    recoveryTasks: [
      { id: 2, description: 'Complete integrity workshop + resubmit project', pointsRecoverable: 10, dueDate: '2024-12-20', isCompleted: false, isVerified: false, pointsRecovered: 0 }
    ],
    employmentBonus: {
      id: 3,
      companyName: 'TechStart',
      position: 'Full-time Backend Developer',
      type: 'full_time',
      hoursPerWeek: 40,
      startDate: '2024-09-01',
      isItRelated: true,
      bonusPoints: 8
    },
    tuitionStatus: {
      isPaid: true,
      overdueDays: 0,
      deductedPoints: 0,
      isEliminated: false
    },
    achievements: [
      { id: 9, type: 'certificate', title: 'IELTS 7.0', description: 'English language certification', points: 4, date: '2024-07-20', status: 'approved' }
    ],
    grantStatus: 'retained',    finalScore: 0
  },
  {
    id: 6,
    fullName: 'Nodira Alimova',
    studentCode: 'STU-2024-006',
    email: 'nodira.alimova@edu.uz',
    phone: '+998901234572',
    groupId: 2,
    groupName: 'CS-102',
    course: 1,
    semester: 2,
    admissionYear: 2024,
    gpa: 86,
    attendanceRate: 90,
    assignmentPoints: 12,
    activityPoints: 7,
    tutorEvaluation: 4,
    corporateCulture: 8,
    penalties: [],
    recoveryTasks: [],
    employmentBonus: null,
    tuitionStatus: {
      isPaid: false,
      dueDate: '2024-11-01',
      overdueDays: 45, // Over 30 days - ELIMINATED
      deductedPoints: 12, // 6 weeks * 2
      isEliminated: true
    },
    achievements: [
      { id: 10, type: 'certificate', title: 'National IT Certificate', description: 'Government IT certification', points: 2, date: '2024-09-01', status: 'approved' }
    ],
    grantStatus: 'eliminated',    finalScore: 0
  },
  {
    id: 7,
    fullName: 'Jasur Ergashev',
    studentCode: 'STU-2023-007',
    email: 'jasur.ergashev@edu.uz',
    phone: '+998901234573',
    groupId: 4,
    groupName: 'CS-202',
    course: 2,
    semester: 1,
    admissionYear: 2023,
    gpa: 90,
    attendanceRate: 94,
    assignmentPoints: 14,
    activityPoints: 8,
    tutorEvaluation: 5,
    corporateCulture: 9,
    penalties: [
      { id: 4, type: 'light', reason: 'Dress code violation', points: -1, date: '2024-11-10', isRecovered: false }
    ],
    recoveryTasks: [],
    employmentBonus: {
      id: 4,
      companyName: 'DataTech',
      position: 'Data Analyst Intern',
      type: 'internship',
      hoursPerWeek: 15,
      startDate: '2024-10-01',
      isItRelated: true,
      bonusPoints: 3
    },
    tuitionStatus: {
      isPaid: true,
      overdueDays: 0,
      deductedPoints: 0,
      isEliminated: false
    },
    achievements: [
      { id: 11, type: 'pdp_role', title: 'Project Member', description: 'Active member in PDP Project', points: 2, date: '2024-08-15', status: 'approved' },
      { id: 12, type: 'volunteering', title: 'Community Outreach', description: 'Taught coding to school students', points: 2, date: '2024-10-20', status: 'approved' }
    ],
    grantStatus: 'retained',    finalScore: 0
  }
]

// Initialize computed fields
mockStudents.forEach(student => {
    student.finalScore = calculateFinalScore(student)
  student.grantStatus = getGrantStatus(student)
})

// Assignment grades for detailed view
export const mockAssignmentGrades: Record<number, AssignmentGrade[]> = {
  1: [
    { id: 1, moduleName: 'ITS Fundamentals', score: 95, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-10-15' },
    { id: 2, moduleName: 'Programming Basics', score: 92, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-11-01' },
    { id: 3, moduleName: 'Web Development', score: 88, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-11-20' }
  ],
  2: [
    { id: 4, moduleName: 'ITS Fundamentals', score: 85, maxScore: 100, isLate: true, isPlagiarism: false, submissionDate: '2024-10-18' },
    { id: 5, moduleName: 'Programming Basics', score: 90, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-11-01' },
    { id: 6, moduleName: 'Web Development', score: 82, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-11-22' }
  ],
  3: [
    { id: 7, moduleName: 'ITS Fundamentals', score: 70, maxScore: 100, isLate: true, isPlagiarism: false, submissionDate: '2024-10-20' },
    { id: 8, moduleName: 'Programming Basics', score: 65, maxScore: 100, isLate: true, isPlagiarism: false, submissionDate: '2024-11-05' },
    { id: 9, moduleName: 'Web Development', score: 75, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-11-21' }
  ],
  4: [
    { id: 10, moduleName: 'Advanced Algorithms', score: 98, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-10-10' },
    { id: 11, moduleName: 'Database Systems', score: 95, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-11-02' },
    { id: 12, moduleName: 'Software Engineering', score: 96, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-11-18' }
  ],
  5: [
    { id: 13, moduleName: 'Advanced Algorithms', score: 78, maxScore: 100, isLate: false, isPlagiarism: true, submissionDate: '2024-10-12' },
    { id: 14, moduleName: 'Database Systems', score: 82, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-11-01' },
    { id: 15, moduleName: 'Software Engineering', score: 80, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-11-20' }
  ],
  6: [
    { id: 16, moduleName: 'ITS Fundamentals', score: 88, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-10-14' },
    { id: 17, moduleName: 'Programming Basics', score: 85, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-11-02' },
    { id: 18, moduleName: 'Web Development', score: 82, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-11-19' }
  ],
  7: [
    { id: 19, moduleName: 'Advanced Algorithms', score: 92, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-10-11' },
    { id: 20, moduleName: 'Database Systems', score: 90, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-11-03' },
    { id: 21, moduleName: 'Software Engineering', score: 88, maxScore: 100, isLate: false, isPlagiarism: false, submissionDate: '2024-11-17' }
  ]
}

// Groups data
export const mockGroups = [
  { id: 1, name: 'CS-101', course: 1, academicYear: '2024-2025' },
  { id: 2, name: 'CS-102', course: 1, academicYear: '2024-2025' },
  { id: 3, name: 'CS-201', course: 2, academicYear: '2024-2025' },
  { id: 4, name: 'CS-202', course: 2, academicYear: '2024-2025' }
]

// Dashboard stats
export const mockDashboardStats = {
  totalStudents: mockStudents.length,
  retainedGrants: mockStudents.filter(s => s.grantStatus === 'retained').length,
  suspendedGrants: mockStudents.filter(s => s.grantStatus === 'suspended').length,
  eliminatedGrants: mockStudents.filter(s => s.grantStatus === 'eliminated').length,
  averageGPA: Math.round(mockStudents.reduce((sum, s) => sum + s.gpa, 0) / mockStudents.length),
  averageAttendance: Math.round(mockStudents.reduce((sum, s) => sum + s.attendanceRate, 0) / mockStudents.length),
  activePenalties: mockStudents.reduce((sum, s) => sum + s.penalties.filter(p => !p.isRecovered).length, 0),
  pendingRecoveryTasks: mockStudents.reduce((sum, s) => sum + s.recoveryTasks.filter(t => !t.isVerified).length, 0)
}
