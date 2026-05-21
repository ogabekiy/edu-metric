import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { 
  mockStudents, 
  mockAssignmentGrades,
  type Student, 
  type Penalty, 
  type RecoveryTask, 
  type Employment, 
  type Achievement,
  type AssignmentGrade,
  calculateFinalScore,
  getGrantStatus
} from './mock-data'

interface AuthState {
  isAuthenticated: boolean
  user: { username: string; role: string } | null
  login: (username: string, password: string) => boolean
  logout: () => void
}

interface StudentState {
  students: Student[]
  selectedStudentId: number | null
  setSelectedStudent: (id: number | null) => void
  addStudent: (student: Omit<Student, 'id' | 'finalScore' | 'grantStatus'>) => void
  updateStudent: (id: number, updates: Partial<Student>) => void
  addPenalty: (studentId: number, penalty: Omit<Penalty, 'id'>) => void
  removePenalty: (studentId: number, penaltyId: number) => void
  addRecoveryTask: (studentId: number, task: Omit<RecoveryTask, 'id' | 'isCompleted' | 'isVerified' | 'pointsRecovered'>) => void
  completeRecoveryTask: (studentId: number, taskId: number, pointsRecovered: number) => void
  updateEmployment: (studentId: number, employment: Omit<Employment, 'id'> | null) => void
  addAchievement: (studentId: number, achievement: Omit<Achievement, 'id' | 'status'>) => void
  removeAchievement: (studentId: number, achievementId: number) => void
  approveAchievement: (studentId: number, achievementId: number, points: number) => void
  updateTuitionStatus: (studentId: number, isPaid: boolean, overdueDays?: number) => void
  updateManualScores: (studentId: number, scores: {
    assignmentPoints?: number
    activityPoints?: number
    tutorEvaluation?: number
    corporateCulture?: number
  }) => void
  addAssignmentGrade: (studentId: number, grade: Omit<AssignmentGrade, 'id'>) => void
  recalculateStudent: (studentId: number) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      login: (username: string, password: string) => {
        // Hardcoded admin credentials
        if (username === 'admin' && password === 'admin123') {
          set({ isAuthenticated: true, user: { username: 'admin', role: 'admin' } })
          return true
        }
        return false
      },
      logout: () => {
        set({ isAuthenticated: false, user: null })
      }
    }),
    {
      name: 'edumetric-auth'
    }
  )
)

export const useStudentStore = create<StudentState>()(
  persist(
    (set, get) => ({
      students: mockStudents,
      selectedStudentId: null,
      
      setSelectedStudent: (id) => set({ selectedStudentId: id }),
      
      addStudent: (studentData) => {
        const newStudent: Student = {
          ...studentData,
          id: Date.now(),
          finalScore: 0,
          grantStatus: 'retained'
        }
        newStudent.finalScore = calculateFinalScore(newStudent)
        newStudent.grantStatus = getGrantStatus(newStudent)
        
        set((state) => ({
          students: [...state.students, newStudent]
        }))
      },
      
      updateStudent: (id, updates) => {
        set((state) => ({
          students: state.students.map((s) => {
            if (s.id === id) {
              const updated = { ...s, ...updates }
              updated.finalScore = calculateFinalScore(updated)
              updated.grantStatus = getGrantStatus(updated)
              return updated
            }
            return s
          })
        }))
      },
      
      addPenalty: (studentId, penalty) => {
        const newPenalty: Penalty = {
          ...penalty,
          id: Date.now()
        }
        set((state) => ({
          students: state.students.map((s) => {
            if (s.id === studentId) {
              const updated = { ...s, penalties: [...s.penalties, newPenalty] }
              updated.finalScore = calculateFinalScore(updated)
              updated.grantStatus = getGrantStatus(updated)
              return updated
            }
            return s
          })
        }))
      },
      
      removePenalty: (studentId, penaltyId) => {
        set((state) => ({
          students: state.students.map((s) => {
            if (s.id === studentId) {
              const updated = { ...s, penalties: s.penalties.filter(p => p.id !== penaltyId) }
              updated.finalScore = calculateFinalScore(updated)
              updated.grantStatus = getGrantStatus(updated)
              return updated
            }
            return s
          })
        }))
      },
      
      addRecoveryTask: (studentId, task) => {
        const newTask: RecoveryTask = {
          ...task,
          id: Date.now(),
          isCompleted: false,
          isVerified: false,
          pointsRecovered: 0
        }
        set((state) => ({
          students: state.students.map((s) => {
            if (s.id === studentId) {
              return { ...s, recoveryTasks: [...s.recoveryTasks, newTask] }
            }
            return s
          })
        }))
      },
      
      completeRecoveryTask: (studentId, taskId, pointsRecovered) => {
        set((state) => ({
          students: state.students.map((s) => {
            if (s.id === studentId) {
              const updatedTasks = s.recoveryTasks.map(t => 
                t.id === taskId 
                  ? { ...t, isCompleted: true, isVerified: true, pointsRecovered } 
                  : t
              )
              const updatedPenalties = s.penalties.map(p => ({ ...p, isRecovered: true }))
              const updated = { ...s, recoveryTasks: updatedTasks, penalties: updatedPenalties }
              updated.finalScore = calculateFinalScore(updated)
              updated.grantStatus = getGrantStatus(updated)
              return updated
            }
            return s
          })
        }))
      },
      
      updateEmployment: (studentId, employment) => {
        set((state) => ({
          students: state.students.map((s) => {
            if (s.id === studentId) {
              const updated = { 
                ...s, 
                employmentBonus: employment ? { ...employment, id: Date.now() } : null 
              }
              updated.finalScore = calculateFinalScore(updated)
              updated.grantStatus = getGrantStatus(updated)
              return updated
            }
            return s
          })
        }))
      },
      
      addAchievement: (studentId, achievement) => {
        const newAchievement: Achievement = {
          ...achievement,
          id: Date.now(),
          status: 'pending'
        }
        set((state) => ({
          students: state.students.map((s) => {
            if (s.id === studentId) {
              return { ...s, achievements: [...s.achievements, newAchievement] }
            }
            return s
          })
        }))
      },

      addAssignmentGrade: (studentId, grade) => {
        const newGrade: AssignmentGrade = { ...grade, id: Date.now() }
        // append to mockAssignmentGrades
        if (!mockAssignmentGrades[studentId]) mockAssignmentGrades[studentId] = []
        mockAssignmentGrades[studentId].push(newGrade)

        // update student's assignmentPoints (scale to max 15)
        set((state) => ({
          students: state.students.map((s) => {
            if (s.id === studentId) {
              const gained = (grade.score / grade.maxScore) * 15
              const updated = { ...s, assignmentPoints: Math.min(15, s.assignmentPoints + gained) }
              updated.finalScore = calculateFinalScore(updated)
              updated.grantStatus = getGrantStatus(updated)
              return updated
            }
            return s
          })
        }))
      },
      
      removeAchievement: (studentId, achievementId) => {
        set((state) => ({
          students: state.students.map((s) => {
            if (s.id === studentId) {
              const updated = { ...s, achievements: s.achievements.filter(a => a.id !== achievementId) }
              updated.finalScore = calculateFinalScore(updated)
              return updated
            }
            return s
          })
        }))
      },
      
      approveAchievement: (studentId, achievementId, points) => {
        set((state) => ({
          students: state.students.map((s) => {
            if (s.id === studentId) {
              const updatedAchievements = s.achievements.map(a => 
                a.id === achievementId 
                  ? { ...a, status: 'approved' as const, points } 
                  : a
              )
              const updated = { ...s, achievements: updatedAchievements }
              updated.finalScore = calculateFinalScore(updated)
              return updated
            }
            return s
          })
        }))
      },
      
      updateTuitionStatus: (studentId, isPaid, overdueDays = 0) => {
        set((state) => ({
          students: state.students.map((s) => {
            if (s.id === studentId) {
              const deductedPoints = Math.floor(overdueDays / 7) * 2
              const isEliminated = overdueDays > 30
              const updated = { 
                ...s, 
                tuitionStatus: {
                  isPaid,
                  overdueDays,
                  deductedPoints,
                  isEliminated
                }
              }
              updated.finalScore = calculateFinalScore(updated)
              updated.grantStatus = getGrantStatus(updated)
              return updated
            }
            return s
          })
        }))
      },
      
      updateManualScores: (studentId, scores) => {
        set((state) => ({
          students: state.students.map((s) => {
            if (s.id === studentId) {
              const updated = { ...s, ...scores }
              updated.finalScore = calculateFinalScore(updated)
              updated.grantStatus = getGrantStatus(updated)
              return updated
            }
            return s
          })
        }))
      },
      
      recalculateStudent: (studentId) => {
        set((state) => ({
          students: state.students.map((s) => {
            if (s.id === studentId) {
              const updated = { ...s }
              updated.finalScore = calculateFinalScore(updated)
              updated.grantStatus = getGrantStatus(updated)
              return updated
            }
            return s
          })
        }))
      }
    }),
    {
      name: 'edumetric-students'
    }
  )
)
