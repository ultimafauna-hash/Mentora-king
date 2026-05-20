/**
 * Type declarations for Mentora platform interfaces
 */

export type UserRole = 'ADMIN' | 'PARENT' | 'ELEVE' | 'ENSEIGNANT' | 'VISITEUR';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  phoneNumber?: string;
  balance?: number; // Teacher or Admin revenues, student wallet (for reference)
  parentEmail?: string; // For ELEVE to link to a PARENT
  isOtpVerified: boolean;
  otpCode?: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string; // e.g., Mathematics, Physics, SVT, French
  level: 'Primaire' | 'Collège' | 'Lycée' | 'Université';
  price: number; // In FCFA
  pdfUrl?: string;
  videoUrl?: string;
  teacherId: string;
  teacherName: string;
  duration?: string;
  rating?: number;
  enrolledStudentsCount: number;
}

export interface QuizQuestion {
  id: string;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  questions: QuizQuestion[];
}

export interface QuizSubmission {
  id: string;
  quizId: string;
  studentId: string;
  score: number; // e.g. 80 out of 100
  totalQuestions: number;
  submittedAt: string;
}

export interface RevisionHomework {
  id: string;
  title: string;
  description: string;
  courseId: string;
  fileUrl?: string;
  dueDate: string;
  teacherId: string;
}

export interface HomeworkSubmission {
  id: string;
  homeworkId: string;
  studentId: string;
  studentName: string;
  homeworkTitle: string;
  fileUrl: string;
  submittedAt: string;
  feedback?: string;
  grade?: string;
}

export interface Booking {
  id: string;
  teacherId: string;
  teacherName: string;
  studentId: string;
  studentName: string;
  date: string;
  timeSlot: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  price: number; // In FCFA
  isPaid: boolean;
}

export interface YengaPayTransaction {
  id: string;
  bookingOrCourseId: string;
  type: 'COURSE' | 'BOOKING';
  amount: number; // In FCFA
  phoneNumber: string; // Ivorian mobile money number (Orange, MTN, Moov)
  operator: 'ORANGE' | 'MTN' | 'MOOV';
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  createdAt: string;
  updatedAt?: string;
  userId: string;
  referenceId: string; // Unique simulation payment ref
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  content: string;
  timestamp: string;
  isRead: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  userId: string;
  isRead: boolean;
  type: 'INFO' | 'PAYMENT' | 'QUIZ' | 'BOOKING';
}
