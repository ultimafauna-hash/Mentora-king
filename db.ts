import fs from 'fs';
import path from 'path';
import { 
  User, Course, Quiz, QuizSubmission, RevisionHomework, 
  HomeworkSubmission, Booking, YengaPayTransaction, Message, AppNotification 
} from './src/types';

const DB_FILE = path.join(process.cwd(), 'db.json');

interface DbSchema {
  users: User[];
  courses: Course[];
  quizzes: Quiz[];
  quizSubmissions: QuizSubmission[];
  homeworks: RevisionHomework[];
  homeworkSubmissions: HomeworkSubmission[];
  bookings: Booking[];
  yengaTransactions: YengaPayTransaction[];
  messages: Message[];
  notifications: AppNotification[];
}

const DEFAULT_USERS: User[] = [
  {
    id: 'usr_teacher_1',
    email: 'dro.yao@mentora.ci',
    name: 'M. Dro Yao',
    role: 'ENSEIGNANT',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
    phoneNumber: '+225 07 48 12 34 56',
    balance: 157500, // Revenue in FCFA
    isOtpVerified: true
  },
  {
    id: 'usr_student_1',
    email: 'koffi.kan@mentora.ci',
    name: 'Koffi Kan Kouamé',
    role: 'ELEVE',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
    phoneNumber: '+225 05 85 99 22 11',
    parentEmail: 'parent.kouame@mentora.ci',
    balance: 0,
    isOtpVerified: true
  },
  {
    id: 'usr_parent_1',
    email: 'parent.kouame@mentora.ci',
    name: 'M. Kouamé Sylvain',
    role: 'PARENT',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    phoneNumber: '+225 01 02 03 04 05',
    balance: 50000,
    isOtpVerified: true
  },
  {
    id: 'usr_admin_1',
    email: 'admin@mentora.ci',
    name: 'Konan Yao (Admin)',
    role: 'ADMIN',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150',
    phoneNumber: '+225 07 11 22 33 44',
    balance: 382000,
    isOtpVerified: true
  }
];

const DEFAULT_COURSES: Course[] = [
  {
    id: 'crs_math_1',
    title: 'Équations du Second Degré & Discriminant',
    description: 'Comprendre et maîtriser la résolution des équations de type ax² + bx + c = 0. Rappels théoriques complets, méthode de calcul du discriminant Delta (Δ), et cas pratiques de dissertation algébrique.',
    category: 'Mathématiques',
    level: 'Collège',
    price: 1500,
    pdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', // Placeholder actual PDF
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    teacherId: 'usr_teacher_1',
    teacherName: 'M. Dro Yao',
    duration: '1h 15m',
    rating: 4.8,
    enrolledStudentsCount: 34
  },
  {
    id: 'crs_physics_1',
    title: 'Cinématique et Lois de Newton',
    description: 'Cours ciblé pour réussir l\'examen du Baccalauréat. Définitions des vecteurs vitesse et accélération, analyse des trois lois fondamentales de la dynamique de Newton, et résolution des exercices de trajectoire de projectiles.',
    category: 'Physique-Chimie',
    level: 'Lycée',
    price: 2000,
    pdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    videoUrl: 'https://www.w3schools.com/html/movie.mp4',
    teacherId: 'usr_teacher_1',
    teacherName: 'M. Dro Yao',
    duration: '2h 10m',
    rating: 4.9,
    enrolledStudentsCount: 45
  },
  {
    id: 'crs_svt_1',
    title: 'La Digestion et le Système Digestif Humain',
    description: 'Étude schématique et ludique des étapes chimiques et mécaniques de la transformation des aliments en nutriments chez le sujet humain.',
    category: 'SVT',
    level: 'Primaire',
    price: 1000,
    pdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    teacherId: 'usr_teacher_1',
    teacherName: 'M. Dro Yao',
    duration: '45m',
    rating: 4.6,
    enrolledStudentsCount: 19
  }
];

const DEFAULT_QUIZZES: Quiz[] = [
  {
    id: 'qz_math_1',
    courseId: 'crs_math_1',
    title: 'Test rapide : Calcul du Discriminant Δ',
    questions: [
      {
        id: 'q1',
        questionText: 'Si Δ > 0, combien de solutions réelles l\'équation ax² + bx + c = 0 possède-t-elle ?',
        options: ['Aucune solution', 'Une seule solution double', 'Deux solutions distinctes', 'Une infinité de solutions'],
        correctOptionIndex: 2
      },
      {
        id: 'q2',
        questionText: 'Quelle est la formule exacte pour calculer le discriminant Δ d\'un trinôme du second degré ?',
        options: ['Δ = b - 4ac', 'Δ = b² - 4ac', 'Δ = b² + 4ac', 'Δ = -b ± √Δ / 2a'],
        correctOptionIndex: 1
      },
      {
        id: 'q3',
        questionText: 'Pour l\'équation x² - 5x + 6 = 0, quelle est la valeur de Δ ?',
        options: ['Δ = -1', 'Δ = 1', 'Δ = 25', 'Δ = 0'],
        correctOptionIndex: 1
      }
    ]
  },
  {
    id: 'qz_phys_1',
    courseId: 'crs_physics_1',
    title: 'Lois de Newton & Forces',
    questions: [
      {
        id: 'qp1',
        questionText: 'Quelle est la formule mathématique de la deuxième loi de Newton dans un repère galiléen ?',
        options: ['Σ F = 0', 'Σ F = m * a', 'F = g * (m1*m2)/d²', 'W = F * d'],
        correctOptionIndex: 1
      },
      {
        id: 'qp2',
        questionText: 'L\'accélération de pesanteur terrestre g en Côte d\'Ivoire (Abidjan) est d\'environ :',
        options: ['9.81 m/s²', '1.62 m/s²', '100 m/s²', '0 m/s²'],
        correctOptionIndex: 0
      }
    ]
  }
];

const DEFAULT_HOMEWORKS: RevisionHomework[] = [
  {
    id: 'hw_math_1',
    title: 'Devoir de Maison : Exercices Discriminant',
    description: 'Résoudre sur une feuille double les équations suivantes : 1) 2x² - 4x + 2 = 0 ; 2) 3x² - x + 12 = 0. Prenez une photo ou générez un PDF pour soumettre.',
    courseId: 'crs_math_1',
    dueDate: '2026-06-15',
    teacherId: 'usr_teacher_1'
  }
];

const DEFAULT_HOMEWORK_SUBMISSIONS: HomeworkSubmission[] = [
  {
    id: 'hws_1',
    homeworkId: 'hw_math_1',
    studentId: 'usr_student_1',
    studentName: 'Koffi Kan Kouamé',
    homeworkTitle: 'Devoir de Maison : Exercices Discriminant',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    submittedAt: '2026-05-19T14:30:22Z',
    feedback: 'Excellent travail, très bien rédigé. Attention à simplifier les fractions finales.',
    grade: 'A'
  }
];

const DEFAULT_BOOKINGS: Booking[] = [
  {
    id: 'b_1',
    teacherId: 'usr_teacher_1',
    teacherName: 'M. Dro Yao',
    studentId: 'usr_student_1',
    studentName: 'Koffi Kan Kouamé',
    date: '2026-05-24',
    timeSlot: '15h00 - 16h30',
    status: 'CONFIRMED',
    price: 3500,
    isPaid: true
  }
];

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'not_1',
    title: 'Bienvenue sur Mentora !',
    content: 'Découvrez notre marketplace de cours rapides, de devoirs et de cours en ligne pour exceller cette année !',
    createdAt: '2026-05-20T10:00:00Z',
    userId: 'usr_student_1',
    isRead: false,
    type: 'INFO'
  }
];

// Initialize and save db if not existing
function readDb(): DbSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error reading JSON DB, initializing defaults:', err);
  }

  const initialDb: DbSchema = {
    users: DEFAULT_USERS,
    courses: DEFAULT_COURSES,
    quizzes: DEFAULT_QUIZZES,
    quizSubmissions: [],
    homeworks: DEFAULT_HOMEWORKS,
    homeworkSubmissions: DEFAULT_HOMEWORK_SUBMISSIONS,
    bookings: DEFAULT_BOOKINGS,
    yengaTransactions: [],
    messages: [
      {
        id: 'msg_1',
        senderId: 'usr_teacher_1',
        senderName: 'M. Dro Yao',
        receiverId: 'usr_student_1',
        receiverName: 'Koffi Kan Kouamé',
        content: 'Bonjour Koffi Kan, n\'oublie pas de faire ton devoir sur le discriminant avant notre cours de dimanche !',
        timestamp: '2026-05-19T09:12:00Z',
        isRead: true
      }
    ],
    notifications: DEFAULT_NOTIFICATIONS
  };

  writeDb(initialDb);
  return initialDb;
}

function writeDb(data: DbSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to JSON DB:', err);
  }
}

export const dbEngine = {
  // Config
  reset: () => {
    if (fs.existsSync(DB_FILE)) {
      fs.unlinkSync(DB_FILE);
    }
    readDb();
  },

  // USERS
  getUsers: (): User[] => readDb().users,
  findUserById: (id: string): User | undefined => readDb().users.find(u => u.id === id),
  findUserByEmail: (email: string): User | undefined => {
    return readDb().users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },
  saveUser: (newUser: User): User => {
    const db = readDb();
    const idx = db.users.findIndex(u => u.id === newUser.id || u.email.toLowerCase() === newUser.email.toLowerCase());
    if (idx > -1) {
      db.users[idx] = { ...db.users[idx], ...newUser };
    } else {
      db.users.push(newUser);
    }
    writeDb(db);
    return newUser;
  },

  // COURSES
  getCourses: (): Course[] => readDb().courses,
  findCourseById: (id: string): Course | undefined => readDb().courses.find(c => c.id === id),
  saveCourse: (course: Course): Course => {
    const db = readDb();
    const idx = db.courses.findIndex(c => c.id === course.id);
    if (idx > -1) {
      db.courses[idx] = { ...db.courses[idx], ...course };
    } else {
      db.courses.push(course);
    }
    writeDb(db);
    return course;
  },

  // QUIZZES
  getQuizzes: (): Quiz[] => readDb().quizzes,
  findQuizById: (id: string): Quiz | undefined => readDb().quizzes.find(q => q.id === id),
  findQuizByCourseId: (courseId: string): Quiz | undefined => {
    const db = readDb();
    let quiz = db.quizzes.find(q => q.courseId === courseId);
    if (!quiz) {
      const course = db.courses.find(c => c.id === courseId);
      if (course) {
        const categoryLower = (course.category || '').toLowerCase();
        let questions = [
          {
            id: 'q_dyn_1',
            questionText: `D'après le cours "${course.title}", quelle est la notion principale abordée ?`,
            options: [course.title, 'La géométrie descriptive', 'La littérature moderne', 'L\'étude de l\'histoire ancienne'],
            correctOptionIndex: 0
          },
          {
            id: 'q_dyn_2',
            questionText: `Quel niveau cible ce module d'évaluation ?`,
            options: ['Primaire', 'Collège', 'Lycée', `Niveau ${course.level}`],
            correctOptionIndex: 3
          },
          {
            id: 'q_dyn_3',
            questionText: 'Pour valider ce module, quel est le score minimum souhaité ?',
            options: ['50%', '75%', '100% de réussite', 'Zéro point'],
            correctOptionIndex: 2
          }
        ];

        if (categoryLower.includes('svt') || categoryLower.includes('bio') || categoryLower.includes('digest')) {
          questions = [
            {
              id: 'q_svt_1',
              questionText: 'Quel organe conduit les aliments de la bouche jusqu\'à l\'estomac ?',
              options: ['L\'œsophage', 'La trachée artère', 'Le gros intestin', 'Le foie'],
              correctOptionIndex: 0
            },
            {
              id: 'q_svt_2',
              questionText: 'Où se termine principalement la digestion pour permettre le passage des nutriments dans le sang ?',
              options: ['L\'œsophage', 'L\'estomac', 'L\'intestin grêle', 'Le gros intestin'],
              correctOptionIndex: 2
            },
            {
              id: 'q_svt_3',
              questionText: 'Quelle substance chimique produite par l\'estomac facilite le découpage des protéines ?',
              options: ['La salive', 'Le suc gastrique et l\'acide chlorhydrique', 'La bile', 'L\'eau pure'],
              correctOptionIndex: 1
            }
          ];
        } else if (categoryLower.includes('math')) {
          questions = [
            {
              id: 'q_mat_1',
              questionText: 'Comment s\'appelle le théorème utile pour calculer les longueurs dans des triangles semblables coupés par des parallèles ?',
              options: ['Théorème de Pythagore', 'Théorème de Thalès', 'Théorème d\'Al-Kashi', 'Loi des sinus'],
              correctOptionIndex: 1
            },
            {
              id: 'q_mat_2',
              questionText: 'Quelle est la valeur de x pour laquelle 2x - 10 = 0 ?',
              options: ['x = 2', 'x = 5', 'x = 10', 'x = -5'],
              correctOptionIndex: 1
            },
            {
              id: 'q_mat_3',
              questionText: 'Une équation du second degré avec un discriminant strictement négatif admet combien de solutions réelles ?',
              options: ['Zéro solution réelle', 'Une solution réelle', 'Deux solutions réelles', 'Une infinité'],
              correctOptionIndex: 0
            }
          ];
        } else if (categoryLower.includes('physic') || categoryLower.includes('chim')) {
          questions = [
            {
              id: 'q_phy_1',
              questionText: 'Quelle est l\'unité de mesure officielle de la force dans le Système International ?',
              options: ['Le Joule (J)', 'Le Watt (W)', 'Le Newton (N)', 'Le Pascal (Pa)'],
              correctOptionIndex: 2
            },
            {
              id: 'q_phy_2',
              questionText: 'Quelle est la formule chimique de l\'eau pure ?',
              options: ['CO2', 'NaCl', 'H2O', 'O2'],
              correctOptionIndex: 2
            },
            {
              id: 'q_phy_3',
              questionText: 'Le pH d\'une solution acide est toujours :',
              options: ['Strictement supérieur à 7', 'Strictement inférieur à 7', 'Égal à 7', 'Supérieur à 14'],
              correctOptionIndex: 1
            }
          ];
        } else if (categoryLower.includes('anglais') || categoryLower.includes('english')) {
          questions = [
            {
              id: 'q_eng_1',
              questionText: 'Quel est le participe passé régulier du verbe "to study" ?',
              options: ['Studying', 'Studied', 'Studies', 'Sutdied'],
              correctOptionIndex: 1
            },
            {
              id: 'q_eng_2',
              questionText: 'Choisissez le mot correct : "She ______ a beautiful premium student."',
              options: ['are', 'is', 'am', 'be'],
              correctOptionIndex: 1
            },
            {
              id: 'q_eng_3',
              questionText: 'Que signifie "Homework" en français ?',
              options: ['Foyer familial', 'Travail de recherche', 'Devoir à la maison', 'Vacances d\'école'],
              correctOptionIndex: 2
            }
          ];
        }

        quiz = {
          id: `qz_dyn_${courseId}`,
          courseId,
          title: `Validation Évaluation : ${course.title}`,
          questions
        };

        db.quizzes.push(quiz);
        writeDb(db);
      } else {
        quiz = {
          id: `qz_fallback_${courseId}`,
          courseId,
          title: `Quiz d'évaluation : Session Standard Mentora`,
          questions: [
            {
              id: 'q_std_1',
              questionText: 'Quel est le fleuve le plus long d\'Afrique de l\'Ouest, traversant plusieurs pays dont le Niger ?',
              options: ['Le fleuve Sassandra', 'Le fleuve Niger', 'Le fleuve Bandama', 'Le fleuve Comoé'],
              correctOptionIndex: 1
            },
            {
              id: 'q_std_2',
              questionText: 'Quelle ville est le cœur économique et la plus grande métropole de la Côte d\'Ivoire ?',
              options: ['Yamoussoukro', 'Abidjan', 'Bouaké', 'San-Pédro'],
              correctOptionIndex: 1
            },
            {
              id: 'q_std_3',
              questionText: 'Comment appelle-t-on le suivi et l\'accompagnement personnalisé d\'un élève par un enseignant qualifié ?',
              options: ['Le mentorat', 'La récréation', 'L\'audition libre', 'Le conseil de classe'],
              correctOptionIndex: 0
            }
          ]
        };
        db.quizzes.push(quiz);
        writeDb(db);
      }
    }
    return quiz;
  },
  saveQuiz: (quiz: Quiz): Quiz => {
    const db = readDb();
    const idx = db.quizzes.findIndex(q => q.id === quiz.id);
    if (idx > -1) {
      db.quizzes[idx] = quiz;
    } else {
      db.quizzes.push(quiz);
    }
    writeDb(db);
    return quiz;
  },
  submitQuiz: (sub: QuizSubmission): QuizSubmission => {
    const db = readDb();
    db.quizSubmissions.push(sub);
    writeDb(db);
    return sub;
  },
  getQuizSubmissions: (studentId?: string): QuizSubmission[] => {
    const db = readDb();
    return studentId ? db.quizSubmissions.filter(s => s.studentId === studentId) : db.quizSubmissions;
  },

  // HOMEWORKS
  getHomeworks: (): RevisionHomework[] => readDb().homeworks,
  getHomeworksByCourseId: (courseId: string) => readDb().homeworks.filter(h => h.courseId === courseId),
  saveHomework: (hw: RevisionHomework): RevisionHomework => {
    const db = readDb();
    db.homeworks.push(hw);
    writeDb(db);
    return hw;
  },
  getHomeworkSubmissions: (): HomeworkSubmission[] => readDb().homeworkSubmissions,
  submitHomework: (sub: HomeworkSubmission): HomeworkSubmission => {
    const db = readDb();
    db.homeworkSubmissions.push(sub);
    writeDb(db);
    return sub;
  },
  gradeHomework: (submissionId: string, grade: string, feedback: string): HomeworkSubmission | null => {
    const db = readDb();
    const idx = db.homeworkSubmissions.findIndex(s => s.id === submissionId);
    if (idx > -1) {
      db.homeworkSubmissions[idx].grade = grade;
      db.homeworkSubmissions[idx].feedback = feedback;
      writeDb(db);
      return db.homeworkSubmissions[idx];
    }
    return null;
  },

  // BOOKINGS
  getBookings: (): Booking[] => readDb().bookings,
  saveBooking: (booking: Booking): Booking => {
    const db = readDb();
    const idx = db.bookings.findIndex(b => b.id === booking.id);
    if (idx > -1) {
      db.bookings[idx] = booking;
    } else {
      db.bookings.push(booking);
    }
    writeDb(db);
    return booking;
  },

  // PAYMENTS & YENGAPAY
  getYengaTransactions: (): YengaPayTransaction[] => readDb().yengaTransactions,
  findYengaTransactionByRef: (ref: string): YengaPayTransaction | undefined => {
    return readDb().yengaTransactions.find(t => t.referenceId === ref);
  },
  saveYengaTransaction: (tx: YengaPayTransaction): YengaPayTransaction => {
    const db = readDb();
    db.yengaTransactions.push(tx);
    writeDb(db);
    return tx;
  },
  updateYengaTransactionStatus: (ref: string, status: 'SUCCESS' | 'FAILED'): YengaPayTransaction | null => {
    const db = readDb();
    const idx = db.yengaTransactions.findIndex(t => t.referenceId === ref);
    if (idx > -1) {
      db.yengaTransactions[idx].status = status;
      db.yengaTransactions[idx].updatedAt = new Date().toISOString();
      
      // Handle actual side effects based on transaction success
      if (status === 'SUCCESS') {
        const tx = db.yengaTransactions[idx];
        
        // 1. If Course buy, trigger notification & enroll student mock
        if (tx.type === 'COURSE') {
          const course = db.courses.find(c => c.id === tx.bookingOrCourseId);
          if (course) {
            course.enrolledStudentsCount += 1;
            // credit teacher
            const teacher = db.users.find(u => u.id === course.teacherId);
            if (teacher) {
              teacher.balance = (teacher.balance || 0) + course.price;
            }
          }
        }
        
        // 2. If Booking reservation, mark paid and confirm booking
        if (tx.type === 'BOOKING') {
          const booking = db.bookings.find(b => b.id === tx.bookingOrCourseId);
          if (booking) {
            booking.isPaid = true;
            booking.status = 'CONFIRMED';
            // credit teacher balance
            const teacher = db.users.find(u => u.id === booking.teacherId);
            if (teacher) {
              teacher.balance = (teacher.balance || 0) + booking.price;
            }
          }
        }
      }

      writeDb(db);
      return db.yengaTransactions[idx];
    }
    return null;
  },

  // MESSAGES
  getMessages: (userId: string): Message[] => {
    const db = readDb();
    return db.messages.filter(m => m.senderId === userId || m.receiverId === userId);
  },
  saveMessage: (msg: Message): Message => {
    const db = readDb();
    db.messages.push(msg);
    writeDb(db);
    return msg;
  },

  // NOTIFICATIONS
  getNotifications: (userId: string): AppNotification[] => {
    const db = readDb();
    return db.notifications.filter(n => n.userId === userId);
  },
  saveNotification: (notif: AppNotification): AppNotification => {
    const db = readDb();
    db.notifications.push(notif);
    writeDb(db);
    return notif;
  },
  markNotificationsAsRead: (userId: string) => {
    const db = readDb();
    db.notifications.forEach(n => {
      if (n.userId === userId) {
        n.isRead = true;
      }
    });
    writeDb(db);
  }
};
