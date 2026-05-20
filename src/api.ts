import { 
  User, Course, Quiz, QuizSubmission, RevisionHomework, 
  HomeworkSubmission, Booking, YengaPayTransaction, Message, AppNotification, UserRole 
} from './types';

const API_BASE = '/api';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Erreur serveur [${res.status}]`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  // 1. AUTH & OTP
  login: (email: string) => {
    return fetchJson<{ message: string; email: string; simulatedOtp?: string }>(
      '/auth/login', 
      {
        method: 'POST',
        body: JSON.stringify({ email }),
      }
    );
  },

  register: (data: { email: string; name: string; role: string; phoneNumber?: string; parentEmail?: string }) => {
    return fetchJson<{ message: string; email: string; simulatedOtp?: string }>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  verifyOtp: (email: string, otp: string) => {
    return fetchJson<{ message: string; user: User }>(
      '/auth/verify-otp',
      {
        method: 'POST',
        body: JSON.stringify({ email, otp }),
      }
    );
  },

  updateProfile: (data: { userId: string; role?: UserRole; name?: string; phoneNumber?: string; parentEmail?: string }) => {
    return fetchJson<{ message: string; user: User }>(
      '/auth/update-profile',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  // 2. COURSES & MARKETPLACE
  getCourses: () => {
    return fetchJson<Course[]>('/courses');
  },

  createCourse: (courseData: Partial<Course>) => {
    return fetchJson<{ message: string; course: Course }>(
      '/courses',
      {
        method: 'POST',
        body: JSON.stringify(courseData),
      }
    );
  },

  getQuiz: (courseId: string) => {
    return fetchJson<Quiz>(`/quizzes/${courseId}`);
  },

  createQuiz: (quizData: { courseId: string; title: string; questions: any[] }) => {
    return fetchJson<{ message: string; quiz: Quiz }>(
      '/quizzes',
      {
        method: 'POST',
        body: JSON.stringify(quizData),
      }
    );
  },

  submitQuiz: (data: { quizId: string; studentId: string; score: number; totalQuestions: number }) => {
    return fetchJson<{ message: string; submission: QuizSubmission }>(
      '/quizzes/submit',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  },

  getQuizSubmissions: (studentId?: string) => {
    return fetchJson<QuizSubmission[]>(`/quizzes/submissions${studentId ? `?studentId=${studentId}` : ''}`);
  },

  // 3. HOMEWORKS (DEVOIRS)
  getHomeworks: () => {
    return fetchJson<RevisionHomework[]>('/homeworks');
  },

  createHomework: (hwData: Partial<RevisionHomework>) => {
    return fetchJson<{ message: string; homework: RevisionHomework }>(
      '/homeworks',
      {
        method: 'POST',
        body: JSON.stringify(hwData),
      }
    );
  },

  getHomeworkSubmissions: () => {
    return fetchJson<HomeworkSubmission[]>('/homeworks/submissions');
  },

  submitHomework: (subData: Partial<HomeworkSubmission>) => {
    return fetchJson<{ message: string; submission: HomeworkSubmission }>(
      '/homeworks/submit',
      {
        method: 'POST',
        body: JSON.stringify(subData),
      }
    );
  },

  gradeHomework: (submissionId: string, grade: string, feedback: string) => {
    return fetchJson<{ message: string; submission: HomeworkSubmission }>(
      '/homeworks/grade',
      {
        method: 'POST',
        body: JSON.stringify({ submissionId, grade, feedback }),
      }
    );
  },

  // 4. BOOKINGS
  getBookings: () => {
    return fetchJson<Booking[]>('/bookings');
  },

  createBooking: (bookingData: Partial<Booking>) => {
    return fetchJson<{ message: string; booking: Booking }>(
      '/bookings',
      {
        method: 'POST',
        body: JSON.stringify(bookingData),
      }
    );
  },

  // 5. YENGAPAY PAYMENTS & VALIDATION
  createYengaPay: (payload: {
    bookingOrCourseId: string;
    type: 'COURSE' | 'BOOKING';
    amount: number;
    phoneNumber: string;
    operator: 'ORANGE' | 'MTN' | 'MOOV';
    userId: string;
  }) => {
    return fetchJson<{ message: string; transaction: YengaPayTransaction; gatewayUrl: string }>(
      '/payments/yengapay/create',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },

  triggerWebhookMock: (referenceId: string, status: 'SUCCESS' | 'FAILED') => {
    // For local interactive simulation with the strict 256 hash checking block
    const serverHash = 'MENTORA_YENGAPAY_SECURE_HASH_2026';
    return fetchJson<any>(
      '/payments/yengapay/webhook',
      {
        method: 'POST',
        body: JSON.stringify({
          referenceId,
          status,
          secretHash: serverHash
        }),
      }
    );
  },

  getTransactionStatus: (ref: string) => {
    return fetchJson<YengaPayTransaction>(`/payments/yengapay/status/${ref}`);
  },

  // 6. CHAT
  getMessages: (userId: string) => {
    return fetchJson<Message[]>(`/messages/${userId}`);
  },

  sendMessage: (msgData: { senderId: string; senderName: string; receiverId: string; receiverName: string; content: string }) => {
    return fetchJson<Message>(
      '/messages',
      {
        method: 'POST',
        body: JSON.stringify(msgData),
      }
    );
  },

  // 7. NOTIFICATIONS
  getNotifications: (userId: string) => {
    return fetchJson<AppNotification[]>(`/notifications/${userId}`);
  },

  markNotificationsAsRead: (userId: string) => {
    return fetchJson<{ message: string }>(
      `/notifications/read/${userId}`,
      {
        method: 'POST',
      }
    );
  },

  // 8. ADMIN REPORTING STATS
  getAdminMetrics: () => {
    return fetchJson<any>('/admin/metrics');
  },

  resetSystem: () => {
    return fetchJson<{ status: string; message: string }>('/admin/reset', { method: 'POST' });
  },

  // 9. FILE UPLOAD SIMULATOR
  uploadFileMock: (filename: string, filetype: 'pdf' | 'video' | 'image') => {
    return fetchJson<{ success: boolean; url: string; name: string }>(
      '/upload',
      {
        method: 'POST',
        body: JSON.stringify({ filename, filetype }),
      }
    );
  }
};
