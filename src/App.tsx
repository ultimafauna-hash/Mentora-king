import React, { useState, useEffect, useMemo } from 'react';
import { 
  BookOpen, Calendar, CheckCircle2, ChevronRight, MessageSquare, 
  Bell, Award, UserCheck, Plus, Send, RefreshCw, Smartphone, 
  CreditCard, ExternalLink, ShieldAlert, Award as AwardIcon, Users, 
  BookMarked, HelpCircle, FileText, Check, AlertCircle, Sparkles, LogOut, ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from './api';
import { 
  User, Course, Quiz, QuizSubmission, RevisionHomework, 
  HomeworkSubmission, Booking, YengaPayTransaction, Message, AppNotification, UserRole 
} from './types';

export default function App() {
  // --- CORE STATE ---
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('mentora_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeTab, setActiveTab] = useState<'home' | 'courses' | 'dashboard' | 'booking' | 'chat'>('home');
  const [courses, setCourses] = useState<Course[]>([]);
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [activeQuizAnswers, setActiveQuizAnswers] = useState<number[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizScoreResult, setQuizScoreResult] = useState<{ score: number; total: number } | null>(null);
  
  // Bookings & Tutors
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedTeacher, setSelectedTeacher] = useState<User | null>(null);
  const [bookingDate, setBookingDate] = useState('2026-05-25');
  const [bookingTime, setBookingTime] = useState('16h00 - 17h30');
  
  // Homework & submissions
  const [homeworks, setHomeworks] = useState<RevisionHomework[]>([]);
  const [homeworkSubmissions, setHomeworkSubmissions] = useState<HomeworkSubmission[]>([]);
  const [hwTitle, setHwTitle] = useState('');
  const [hwDesc, setHwDesc] = useState('');
  const [hwCourseId, setHwCourseId] = useState('');
  const [hwDueDate, setHwDueDate] = useState('2026-06-10');
  const [submitHwFile, setSubmitHwFile] = useState<string>('');
  const [submitHwSelectedId, setSubmitHwSelectedId] = useState<string>('');

  // Notifications
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Chat
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [selectedChatPartner, setSelectedChatPartner] = useState<User | null>(null);
  const [typedMessage, setTypedMessage] = useState('');
  
  // YengaPay checkout drawer simulator
  const [checkoutPayload, setCheckoutPayload] = useState<{
    bookingOrCourseId: string;
    type: 'COURSE' | 'BOOKING';
    amount: number;
    title: string;
  } | null>(null);
  const [checkoutOperator, setCheckoutOperator] = useState<'ORANGE' | 'MTN' | 'MOOV'>('ORANGE');
  const [checkoutPhone, setCheckoutPhone] = useState('0707000000');
  const [checkoutTransaction, setCheckoutTransaction] = useState<YengaPayTransaction | null>(null);
  const [checkoutStage, setCheckoutStage] = useState<'INPUT' | 'PIN_PROMPT' | 'SUCCESS' | 'FAILED'>('INPUT');

  // Authentication State
  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('');
  const [authRoleSelection, setAuthRoleSelection] = useState<UserRole>('ELEVE');
  const [authPhone, setAuthPhone] = useState('');
  const [parentEmailLink, setParentEmailLink] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSimulatedMessage, setOtpSimulatedMessage] = useState('');
  const [authError, setAuthError] = useState('');
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

  // Filter & Search states
  const [courseSearch, setCourseSearch] = useState('');
  const [selectedLevelFilter, setSelectedLevelFilter] = useState<string>('TOUS');
  const [selectedTeacherFilter, setSelectedTeacherFilter] = useState<string>('TOUS');

  // UI state
  const [installPwaPrompt, setInstallPwaPrompt] = useState(true);
  const [adminMetrics, setAdminMetrics] = useState<any>(null);

  // Simulated live loading indicator
  const [fetchingNetwork, setFetchingNetwork] = useState(false);

  // Parent tracking state
  const [parentSearchChildEmail, setParentSearchChildEmail] = useState('');
  const [parentLinkedChild, setParentLinkedChild] = useState<User | null>(null);
  const [parentChildQuizzes, setParentChildQuizzes] = useState<QuizSubmission[]>([]);

  // Teacher new course builder states
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');
  const [newCoursePrice, setNewCoursePrice] = useState('1000');
  const [newCourseLevel, setNewCourseLevel] = useState<'Primaire' | 'Collège' | 'Lycée'>('Collège');
  const [newCourseCategory, setNewCourseCategory] = useState('Mathématiques');

  // Live poll trigger counter for messaging/payments simulation
  const [pollTrigger, setPollTrigger] = useState(0);

  // --- INITIAL DATA FETCH ---
  useEffect(() => {
    fetchInitialData();
  }, [currentUser, pollTrigger]);

  const fetchInitialData = async () => {
    try {
      setFetchingNetwork(true);
      // Fetch platform courses
      const courseList = await api.getCourses();
      setCourses(courseList);

      // Fetch bookings
      const bookingList = await api.getBookings();
      setBookings(bookingList);

      // Fetch homeworks & submissions
      const homeworkList = await api.getHomeworks();
      setHomeworks(homeworkList);
      const subList = await api.getHomeworkSubmissions();
      setHomeworkSubmissions(subList);

      // Fetch notifications and chat if logged in
      if (currentUser) {
        const notifList = await api.getNotifications(currentUser.id);
        setNotifications(notifList);

        const pmList = await api.getMessages(currentUser.id);
        setChatMessages(pmList);

        if (currentUser.role === 'ADMIN') {
          const stats = await api.getAdminMetrics();
          setAdminMetrics(stats);
        }

        // Parent workflow
        if (currentUser.role === 'PARENT') {
          // prefill with some existing link
          const allUsers = await fetch('/api/health').then(() => {
            // we will find matching student
            api.getAdminMetrics().then(res => {
              // we can fetch child profile
              if (currentUser.email === 'parent.kouame@mentora.ci') {
                setParentSearchChildEmail('koffi.kan@mentora.ci');
                handleParentSearchChild('koffi.kan@mentora.ci');
              }
            });
          });
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setFetchingNetwork(false);
    }
  };

  // Chat conversation polling (Simulated rapid sync)
  useEffect(() => {
    if (!currentUser) return;
    const interval = setInterval(() => {
      setPollTrigger(p => p + 1);
    }, 6000); // Poll every 6s for fresh submissions, bookings, and notifications
    return () => clearInterval(interval);
  }, [currentUser]);

  // Handle Parent Child link lookup
  const handleParentSearchChild = async (email: string) => {
    try {
      setFetchingNetwork(true);
      const targetChildEmail = email || parentSearchChildEmail;
      if (!targetChildEmail) return;

      // Simulate lookup on backend users database via admin stats division
      const stats = await fetch('/api/health').then(() => {
        // Quick REST logic mock lookup
        return api.getQuizSubmissions();
      });

      // Fetch matching student info (Simulated lookup)
      if (targetChildEmail === 'koffi.kan@mentora.ci') {
        setParentLinkedChild({
          id: 'usr_student_1',
          email: 'koffi.kan@mentora.ci',
          name: 'Koffi Kan Kouamé',
          role: 'ELEVE',
          avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
          phoneNumber: '+225 05 85 99 22 11',
          parentEmail: currentUser?.email,
          isOtpVerified: true
        });
        const kidScores = stats.filter(s => s.studentId === 'usr_student_1');
        // If empty, supply some visual mock for Koffi Kan
        if (kidScores.length === 0) {
          setParentChildQuizzes([
            { id: 'sub_mock_1', quizId: 'qz_math_1', studentId: 'usr_student_1', score: 2, totalQuestions: 3, submittedAt: new Date().toISOString() }
          ]);
        } else {
          setParentChildQuizzes(kidScores);
        }
      } else {
        alert("Aucun élève trouvé avec cet email ou n'a pas encore de devoirs associés.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFetchingNetwork(false);
    }
  };

  // --- ACTIONS ---

  // OTP Login Initiation
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authEmail) {
      setAuthError('Veuillez entrer une adresse email valide');
      return;
    }
    try {
      setFetchingNetwork(true);
      const res = await api.login(authEmail);
      setOtpSent(true);
      if (res.simulatedOtp) {
        setOtpCode(res.simulatedOtp); // Pre-fill simulation for smooth UI preview!
        setOtpSimulatedMessage(`[SIMULATEUR INTERNE] Code envoyé à ${authEmail} : ${res.simulatedOtp}`);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Une erreur est survenue.');
    } finally {
      setFetchingNetwork(false);
    }
  };

  // OTP Signup Initiation
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authEmail || !authName || !authRoleSelection) {
      setAuthError('Veuillez renseigner tous les champs obligatoires');
      return;
    }
    try {
      setFetchingNetwork(true);
      const res = await api.register({
        email: authEmail,
        name: authName,
        role: authRoleSelection,
        phoneNumber: authPhone,
        parentEmail: authRoleSelection === 'ELEVE' ? parentEmailLink : undefined
      });
      setOtpSent(true);
      if (res.simulatedOtp) {
        setOtpCode(res.simulatedOtp); // Pre-fill simulation
        setOtpSimulatedMessage(`[SIMULATEUR INTERNE] Code de validation profil : ${res.simulatedOtp}`);
      }
    } catch (err: any) {
      setAuthError(err.message || "Erreur lors de la création d'un compte");
    } finally {
      setFetchingNetwork(false);
    }
  };

  // Verify OTP input
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!otpCode) {
      setAuthError('Veuillez entrer le code de vérification reçu');
      return;
    }
    try {
      setFetchingNetwork(true);
      const res = await api.verifyOtp(authEmail, otpCode);
      const authenticatedUser = res.user;
      setCurrentUser(authenticatedUser);
      localStorage.setItem('mentora_user', JSON.stringify(authenticatedUser));
      
      // Close OTP view
      setOtpSent(false);
      setOtpSimulatedMessage('');
      
      // Auto-update appropriate tabs
      if (authenticatedUser.role === 'ADMIN') {
        setActiveTab('dashboard');
      } else {
        setActiveTab('home');
      }
    } catch (err: any) {
      setAuthError(err.message || 'Code de vérification erroné');
    } finally {
      setFetchingNetwork(false);
    }
  };

  // Logout
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('mentora_user');
    setActiveTab('home');
  };

  // Add course (Teacher workflow)
  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle || !newCourseDesc) {
      alert('Veuillez renseigner le titre et la description.');
      return;
    }
    if (!currentUser) return;

    try {
      setFetchingNetwork(true);
      const newCoursePayload = {
        title: newCourseTitle,
        description: newCourseDesc,
        price: parseInt(newCoursePrice) || 1000,
        level: newCourseLevel as any,
        category: newCourseCategory,
        teacherId: currentUser.id,
        teacherName: currentUser.name,
        pdfUrl: 'https://www.w3sol.org/media/dummy.pdf'
      };

      await api.createCourse(newCoursePayload);
      alert('Félicitations ! Votre cours a été ajouté au marketplace Mentora.');
      setNewCourseTitle('');
      setNewCourseDesc('');
      setNewCoursePrice('1500');
      fetchInitialData();
    } catch (err) {
      console.error(err);
      alert("Une erreur s'est produite lors de la mise en ligne.");
    } finally {
      setFetchingNetwork(false);
    }
  };

  // Open Course details & Quiz
  const handleOpenCourse = async (course: Course) => {
    setActiveCourse(course);
    setQuizScoreResult(null);
    setActiveQuiz(null);
    try {
      setFetchingNetwork(true);
      const quizData = await api.getQuiz(course.id);
      setActiveQuiz(quizData);
      setActiveQuizAnswers(new Array(quizData.questions.length).fill(-1));
      setCurrentQuestionIndex(0);
    } catch (err) {
      console.log('No quiz for this course or load error:', err);
      setActiveQuiz(null);
    } finally {
      setFetchingNetwork(false);
    }
  };

  // Answer interactive Quiz questions
  const handleSelectQuizOption = (optionIdx: number) => {
    if (!activeQuiz) return;
    const upd = [...activeQuizAnswers];
    upd[currentQuestionIndex] = optionIdx;
    setActiveQuizAnswers(upd);
  };

  // Submit active Quiz
  const handleSubmitActiveQuiz = async () => {
    if (!activeQuiz || !currentUser) return;
    
    let calculatedScore = 0;
    activeQuiz.questions.forEach((q, idx) => {
      if (activeQuizAnswers[idx] === q.correctOptionIndex) {
        calculatedScore += 1;
      }
    });

    try {
      setFetchingNetwork(true);
      await api.submitQuiz({
        quizId: activeQuiz.id,
        studentId: currentUser.id,
        score: calculatedScore,
        totalQuestions: activeQuiz.questions.length
      });

      setQuizScoreResult({
        score: calculatedScore,
        total: activeQuiz.questions.length
      });
    } catch (err) {
      console.error(err);
      alert('Échec de soumission du quiz');
    } finally {
      setFetchingNetwork(false);
    }
  };

  // Initiate tutor booking form
  const handleBookTutor = async () => {
    if (!currentUser) {
      alert('Veuillez vous connecter pour réserver un tuteur.');
      return;
    }
    if (!selectedTeacher) return;

    try {
      setFetchingNetwork(true);
      const bookingRes = await api.createBooking({
        teacherId: selectedTeacher.id,
        teacherName: selectedTeacher.name,
        studentId: currentUser.id,
        studentName: currentUser.name,
        date: bookingDate,
        timeSlot: bookingTime,
        price: 3500 // hourly standard fee in Abidjan
      });

      // Launch secure YengaPay gateway drawer for checking out!
      const bookingData = bookingRes.booking;
      setCheckoutPayload({
        bookingOrCourseId: bookingData.id,
        type: 'BOOKING',
        amount: bookingData.price,
        title: `Réservation Mentorat : ${selectedTeacher.name}`
      });
      setCheckoutStage('INPUT');
    } catch (err) {
      console.error(err);
      alert('Impossible d’initier la réservation.');
    } finally {
      setFetchingNetwork(false);
    }
  };

  // Trigger Purchase on Course catalog
  const handleBuyCourseCheckout = (course: Course) => {
    if (!currentUser) {
      alert('Veuillez vous inscrire ou vous connecter pour débloquer ce cours.');
      return;
    }
    setCheckoutPayload({
      bookingOrCourseId: course.id,
      type: 'COURSE',
      amount: course.price,
      title: `Pack Cours : ${course.title}`
    });
    setCheckoutStage('INPUT');
  };

  // Complete Simulated YengaPay Checkout payment flow
  const handleYengaPaySubmit = async () => {
    if (!checkoutPayload || !currentUser) return;
    try {
      setFetchingNetwork(true);
      
      // 1. Invoke API to register transaction state in server DB
      const res = await api.createYengaPay({
        bookingOrCourseId: checkoutPayload.bookingOrCourseId,
        type: checkoutPayload.type,
        amount: checkoutPayload.amount,
        phoneNumber: checkoutPhone,
        operator: checkoutOperator,
        userId: currentUser.id
      });

      setCheckoutTransaction(res.transaction);
      setCheckoutStage('PIN_PROMPT');
    } catch (err) {
      console.error(err);
      alert('Erreur technique YengaPay');
    } finally {
      setFetchingNetwork(false);
    }
  };

  // Validate Transaction on Simulator
  const handleYengaPayValidateSimulated = async (statusOutcome: 'SUCCESS' | 'FAILED') => {
    if (!checkoutTransaction) return;
    try {
      setFetchingNetwork(true);
      
      // Invoke webhook mock securely with standard signature
      await api.triggerWebhookMock(checkoutTransaction.referenceId, statusOutcome);
      
      setCheckoutStage(statusOutcome === 'SUCCESS' ? 'SUCCESS' : 'FAILED');
      
      // Update local wallet view if teacher or student
      fetchInitialData();
    } catch (err) {
      console.error(err);
      alert("La transaction n'a pas pu être validée par le webhook.");
    } finally {
      setFetchingNetwork(false);
    }
  };

  // Submit Homework Assignment (Student)
  const handleHomeworkSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitHwSelectedId || !submitHwFile) {
      alert('Veuillez sélectionner un devoir et insérer des détails de rédaction.');
      return;
    }
    if (!currentUser) return;

    try {
      setFetchingNetwork(true);
      const hwObj = homeworks.find(h => h.id === submitHwSelectedId);
      
      await api.submitHomework({
        homeworkId: submitHwSelectedId,
        studentId: currentUser.id,
        studentName: currentUser.name,
        homeworkTitle: hwObj?.title || 'Devoir rédigé',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
      });

      alert('Votre devoir a bien été soumis à l’enseignant.');
      setSubmitHwSelectedId('');
      setSubmitHwFile('');
      fetchInitialData();
    } catch (err) {
      console.error(err);
      alert('Soumission échouée.');
    } finally {
      setFetchingNetwork(false);
    }
  };

  // Grade Homework Submission (Teacher)
  const handleGradeSubmission = async (subId: string, grade: string, feedback: string) => {
    try {
      setFetchingNetwork(true);
      await api.gradeHomework(subId, grade, feedback);
      alert('La copie de l\'élève a été corrigée et notifiée.');
      fetchInitialData();
    } catch (err) {
      console.error(err);
      alert("Échec d'enregistrement de la correction");
    } finally {
      setFetchingNetwork(false);
    }
  };

  // Clear all database back to original setup for pristine demonstration
  const handleResetSystemDB = async () => {
    if (!confirm('Voulez-vous vraiment réinitialiser Mentora à son état d’usine ?')) return;
    try {
      setFetchingNetwork(true);
      await api.resetSystem();
      localStorage.removeItem('mentora_user');
      setCurrentUser(null);
      fetchInitialData();
      alert('Mentora a été réinitialisé !');
    } catch (err) {
      console.error(err);
    } finally {
      setFetchingNetwork(false);
    }
  };

  // Handle send real-time chat message
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage || !currentUser || !selectedChatPartner) return;

    try {
      const msg = await api.sendMessage({
        senderId: currentUser.id,
        senderName: currentUser.name,
        receiverId: selectedChatPartner.id,
        receiverName: selectedChatPartner.name,
        content: typedMessage
      });

      setChatMessages(prev => [...prev, msg]);
      setTypedMessage('');
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenChatWithUser = (partner: User) => {
    setSelectedChatPartner(partner);
    setActiveTab('chat');
  };

  // Get unique teachers from courses to trigger filter options
  const uniqueTeachers = useMemo(() => {
    const list: { id: string; name: string }[] = [];
    const ids = new Set<string>();
    courses.forEach(c => {
      if (c.teacherId && !ids.has(c.teacherId)) {
        ids.add(c.teacherId);
        list.push({ id: c.teacherId, name: c.teacherName });
      }
    });
    return list;
  }, [courses]);

  // Filter courses by search string, category level & teacher
  const filteredCoursesList = useMemo(() => {
    return courses.filter(c => {
      const matchesSearch = c.title.toLowerCase().includes(courseSearch.toLowerCase()) || 
                            c.category.toLowerCase().includes(courseSearch.toLowerCase()) ||
                            c.description.toLowerCase().includes(courseSearch.toLowerCase());
      const matchesLevel = selectedLevelFilter === 'TOUS' || c.level.toUpperCase() === selectedLevelFilter.toUpperCase();
      const matchesTeacher = selectedTeacherFilter === 'TOUS' || c.teacherId === selectedTeacherFilter;
      return matchesSearch && matchesLevel && matchesTeacher;
    });
  }, [courses, courseSearch, selectedLevelFilter, selectedTeacherFilter]);

  // List of active qualified educators
  const qualifiedTeachersList = useMemo(() => {
    // Return Yao and general registered educators
    return [
      {
        id: 'usr_teacher_1',
        name: 'M. Dro Yao',
        email: 'dro.yao@mentora.ci',
        role: 'ENSEIGNANT' as UserRole,
        avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
        phoneNumber: '+225 07 48 12 34 56',
        isOtpVerified: true,
        description: 'Enseignant Certifié en Mathématiques - 15 ans d\'expérience au Lycée Classique d\'Abidjan.'
      },
      {
        id: 'usr_teacher_2',
        name: 'Mme. Koffi Marie-Noëlle',
        email: 'marie.koffi@mentora.ci',
        role: 'ENSEIGNANT' as UserRole,
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150',
        phoneNumber: '+225 05 99 88 77 66',
        isOtpVerified: true,
        description: 'Professeur de SVT ciblée. Méthode intuitive pour Primaire & Collège.'
      }
    ];
  }, []);

  return (
    <div className="app-frame" id="mentora_main_shell">
      
      {/* HEADER BAR */}
      <header className="sticky top-0 z-30 bg-white text-[#1A1A1A] px-4 py-3.5 shadow-xs flex justify-between items-center border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-[#006B3F] rounded-xl flex items-center justify-center text-white font-extrabold text-xl font-display shadow-sm">M</div>
          <span className="text-xl font-extrabold tracking-tight text-[#1A1A1A] flex items-center justify-center font-display">
            MENTORA<span className="text-[#FF8200]">.</span>
          </span>
        </div>

        {/* Dynamic header items */}
        <div className="flex items-center gap-2">
          {fetchingNetwork && (
            <motion.div 
              animate={{ rotate: 360 }} 
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className="p-1"
            >
              <RefreshCw className="w-4 h-4 text-ivory-orange" />
            </motion.div>
          )}

          {currentUser ? (
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold bg-[#FF8200]/10 text-[#FF8200] border border-[#FF8200]/20 px-2 py-0.5 rounded-full uppercase font-mono">
                {currentUser.role === 'ELEVE' ? 'Élève' : currentUser.role}
              </span>

              {/* Notification Toggle Button */}
              <button 
                id="header_notif_btn"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  if (notifications.some(n => !n.isRead)) {
                    api.markNotificationsAsRead(currentUser.id).then(() => {
                      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
                    });
                  }
                }}
                className="relative p-1.5 hover:bg-gray-50 rounded-full transition text-[#1A1A1A]"
              >
                <Bell className="w-5 h-5 text-gray-700" />
                {notifications.some(n => !n.isRead) && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-ivory-orange rounded-full border-2 border-white"></span>
                )}
              </button>

              <button 
                id="header_logout_btn"
                onClick={handleLogout} 
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-50 transition"
                title="Se déconnecter"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button 
              id="header_login_req_btn"
              onClick={() => {
                setAuthMode('LOGIN');
                setActiveTab('dashboard');
              }}
              className="text-xs bg-[#FF8200] hover:bg-[#e67500] font-bold text-white px-3 py-1.5 rounded-xl font-display transition shadow-sm cursor-pointer"
            >
              Connexion
            </button>
          )}
        </div>
      </header>

      {/* NOTIFICATIONS FLOAT OVERLAY */}
      <AnimatePresence>
        {showNotifications && currentUser && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-14 right-4 left-4 z-40 bg-white rounded-xl shadow-xl border border-gray-100 p-4 max-h-[350px] overflow-y-auto no-scrollbar"
            id="notifications_panel"
          >
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-50">
              <span className="font-bold text-gray-800 font-display flex items-center gap-1.5 text-sm">
                <Bell className="w-4 h-4 text-ivory-green" /> Notifications ({notifications.length})
              </span>
              <button 
                onClick={() => setShowNotifications(false)} 
                className="text-xs text-gray-400 hover:text-gray-600 font-semibold"
              >
                Fermer
              </button>
            </div>
            {notifications.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6">Aucune nouvelle notification.</p>
            ) : (
              <div className="space-y-2.5">
                {notifications.map(n => (
                  <div key={n.id} className="p-2.5 bg-gray-50 rounded-lg text-xs border border-gray-100">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-gray-700 flex items-center gap-1">
                        {n.type === 'PAYMENT' && <CreditCard className="w-3 h-3 text-ivory-orange" />}
                        {n.type === 'QUIZ' && <Award className="w-3 h-3 text-emerald-600" />}
                        {n.type === 'INFO' && <AlertCircle className="w-3 h-3 text-blue-500" />}
                        {n.title}
                      </span>
                      <span className="text-[9px] text-gray-400 font-mono">
                        {new Date(n.createdAt).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                    <p className="text-gray-600 leading-relaxed">{n.content}</p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* WORKSPACE AREA */}
      <main className="flex-grow p-4 pb-24 overflow-y-auto no-scrollbar">

        {/* PWA WEB INSTALL PROMPT (Modern and elegant Afrique widget) */}
        {installPwaPrompt && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="bg-radial from-white to-gray-50 border border-emerald-100 p-3.5 rounded-xl shadow-sm mb-4 flex items-center justify-between gap-3 relative overflow-hidden"
          >
            <div className="absolute right-0 bottom-0 translate-x-2 translate-y-2 opacity-15">
              <Smartphone className="w-24 h-24 text-ivory-green" />
            </div>
            
            <div className="flex items-center gap-3 relative z-10">
              <div className="p-2.5 bg-ivory-green/10 text-ivory-green rounded-xl">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-black font-display tracking-tight flex items-center gap-1.5">
                  Installer Mentora PWA <Sparkles className="w-3.5 h-3.5 text-ivory-orange" />
                </h4>
                <p className="text-[10px] text-gray-500">Accès ultra rapide et économie de vos données mobiles en 1 clic !</p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-1.5 relative z-10">
              <button 
                id="pwa_install_btn"
                onClick={() => {
                  alert("Mentora est désormais prêt dans vos favoris ! Astuce : Choisissez 'Ajouter à l'écran d'accueil' depuis le menu de votre navigateur.");
                  setInstallPwaPrompt(false);
                }} 
                className="bg-ivory-green hover:bg-ivory-green-dark text-white font-bold text-[10px] px-3 py-1.5 rounded-lg shadow-sm transition inline-flex items-center gap-1 cursor-pointer"
              >
                Installer <ArrowRight className="w-3 h-3" />
              </button>
              <button 
                onClick={() => setInstallPwaPrompt(false)} 
                className="text-[9px] text-gray-400 hover:text-gray-600 font-semibold"
              >
                Plus tard
              </button>
            </div>
          </motion.div>
        )}

        {/* --- VIEW SWITCHER --- */}
        <AnimatePresence mode="wait">
          
          {/* 1. HOME VIEW */}
          {activeTab === 'home' && (
            <motion.div 
              key="home_view" 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Dynamic Header Box */}
              <div className="bg-[#006B3F] text-white rounded-[28px] p-6 shadow-md relative overflow-hidden">
                {/* Clean Right Aesthetic Pillar accents to match Design HTML */}
                <div className="absolute right-6 top-1/2 -translate-y-1/2 flex space-x-1.5 opacity-30">
                  <div className="w-2 h-8 bg-[#FF8200] rounded-full"></div>
                  <div className="w-2 h-14 bg-white/25 rounded-full"></div>
                  <div className="w-2 h-10 bg-white/50 rounded-full"></div>
                </div>

                <div className="relative z-10 space-y-3 max-w-[80%]">
                  <div className="inline-flex items-center gap-1.5 bg-[#FF8200] text-white text-[9.5px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                    <Sparkles className="w-3 h-3" /> L'excellence Ivoirienne 🇨🇮
                  </div>

                  {currentUser ? (
                    <div>
                      <h2 className="text-xl font-extrabold font-display leading-tight">
                        Akwaba, {currentUser.name} !
                      </h2>
                      <p className="text-xs text-white/80 mt-1">
                        {currentUser.role === 'PARENT' 
                          ? 'Suivez le rendement académique de votre enfant et réglez ses cours en toute sécurité.' 
                          : 'Révisez vos formules, jouez aux tests rapides, et validez vos examens de passage !'}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <h2 className="text-xl font-extrabold font-display leading-tight">
                        Apprendre et Réussir n'a jamais été aussi simple
                      </h2>
                      <p className="text-xs text-white/80 mt-1">
                        Pour l'élève de l'Afrique Moderne. Cours essentiels, Quiz animés et Tuteurs d'exception à la commande.
                      </p>
                    </div>
                  )}

                  {/* Call to actions */}
                  <div className="pt-2 flex gap-3">
                    <button 
                      onClick={() => setActiveTab('courses')}
                      className="bg-white text-[#006B3F] text-xs font-black px-4 py-2 rounded-xl shadow hover:bg-gray-50 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#FF8200]" /> Explorer cours
                    </button>
                    {!currentUser && (
                      <button 
                        onClick={() => {
                          setAuthMode('REGISTER');
                          setActiveTab('dashboard');
                        }}
                        className="bg-[#FF8200] text-white text-xs font-black px-4 py-2 rounded-xl shadow hover:bg-[#e67500] flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                         S'inscrire
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* STATS CHIPS GRID */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="bg-white p-4 rounded-[22px] border border-gray-100 flex items-center gap-3.5 shadow-sm">
                  <div className="p-3 bg-amber-50 text-[#FF8200] rounded-xl">
                    <BookMarked className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs text-gray-400 font-medium">Cours Prêts</span>
                    <span className="text-sm font-extrabold text-[#1A1A1A] font-display">{courses.length} Modules</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-[22px] border border-gray-100 flex items-center gap-3.5 shadow-sm">
                  <div className="p-3 bg-emerald-50 text-[#006B3F] rounded-xl font-bold">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs text-gray-400 font-medium">Mentors Stars</span>
                    <span className="text-sm font-extrabold text-[#006B3F] font-display">Disponible</span>
                  </div>
                </div>
              </div>

              {/* RECOMMENDED COURSE HANDOUT */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-extrabold text-xs uppercase tracking-wider text-gray-500 font-display">
                    Sujets Chauds du Moment 🔥
                  </h3>
                  <button onClick={() => setActiveTab('courses')} className="text-xs text-[#FF8200] font-bold flex items-center gap-0.5">
                    Tout voir <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {courses.slice(0, 2).map(c => (
                    <div 
                      key={c.id} 
                      onClick={() => handleOpenCourse(c)}
                      className="bg-white p-4 rounded-[24px] border border-gray-100 hover:border-[#006B3F]/25 hover:shadow-md transition-all duration-300 shadow-sm cursor-pointer flex justify-between items-center group"
                    >
                      <div className="space-y-1.5 max-w-[70%]">
                        <div className="flex items-center gap-2">
                          <span className="bg-emerald-50 text-[#006B3F] font-extrabold text-[9px] px-2.5 py-0.5 rounded-full uppercase">
                            {c.level}
                          </span>
                          <span className="text-gray-400 text-[10px] font-semibold font-mono">{c.category}</span>
                        </div>
                        <h4 className="font-extrabold text-sm text-[#1A1A1A] group-hover:text-[#006B3F] transition-colors font-display line-clamp-1">
                          {c.title}
                        </h4>
                        <p className="text-[10px] text-gray-500 line-clamp-1">{c.description}</p>
                      </div>

                      <div className="text-right flex flex-col justify-between h-full">
                        <span className="text-xs font-black text-[#FF8200] font-mono">
                          {c.price === 0 ? 'Gratuit' : `${c.price} FCFA`}
                        </span>
                        <div className="inline-flex self-end items-center justify-center p-1.5 bg-gray-50 text-gray-600 rounded-lg group-hover:bg-[#FF8200] group-hover:text-white transition mt-2">
                          <ChevronRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* DETAILED FEATURES PROMOTION SLIDER FOR VISITOR */}
              <div className="bg-amber-50/40 p-4 rounded-[24px] border border-amber-100 space-y-3 shadow-xs">
                <h4 className="text-xs font-bold text-amber-950 font-display flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#FF8200]" /> Mentora, Optimisé pour vos Forfaits Mobiles
                </h4>
                <div className="grid grid-cols-3 gap-2.5 text-center text-[10px] text-amber-950">
                  <div className="p-2.5 bg-white rounded-[16px] border border-amber-100/50 shadow-2xs">
                    <p className="font-bold text-[#006B3F] font-display">Léger</p>
                    <p className="text-[8.5px] text-gray-500 mt-0.5 leading-snug">Pas d'audio lourd en tâche de fond</p>
                  </div>
                  <div className="p-2.5 bg-white rounded-[16px] border border-amber-100/50 shadow-2xs">
                    <p className="font-bold text-[#006B3F] font-display">Offline Cache</p>
                    <p className="text-[8.5px] text-gray-500 mt-0.5 leading-snug">Les PDF s'ouvrent en une seconde</p>
                  </div>
                  <div className="p-2.5 bg-white rounded-[16px] border border-amber-100/50 shadow-2xs">
                    <p className="font-bold text-[#006B3F] font-display">YengaPay</p>
                    <p className="text-[8.5px] text-gray-500 mt-0.5 leading-snug">Zéro carte bancaire requise !</p>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* 2. COURSES MARKETPLACE (CATALOGUE) */}
          {activeTab === 'courses' && (
            <motion.div 
              key="courses_view" 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Filter layout */}
              <div className="space-y-2.5">
                <h2 className="text-lg font-black text-gray-800 font-display tracking-tight">
                  Bibliothèque de Réussite
                </h2>
                <p className="text-xs text-gray-500">Choisissez votre niveau d'étude ou recherchez des matières spécifiques.</p>

                {/* Search Bar */}
                <input 
                  id="course_search_bar"
                  aria-label="Rechercher des cours et matières"
                  type="text" 
                  placeholder="Rechercher Mathématiques, SVT..."
                  value={courseSearch}
                  onChange={(e) => setCourseSearch(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-ivory-green placeholder:text-gray-400"
                />

                {/* Category selectors */}
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-1 nav-filter-tones">
                  {['TOUS', 'Primaire', 'Collège', 'Lycée'].map(lvl => (
                    <button
                      key={lvl}
                      onClick={() => setSelectedLevelFilter(lvl)}
                      className={`text-[10px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full border transition cursor-pointer whitespace-nowrap ${
                        selectedLevelFilter === lvl 
                          ? 'bg-ivory-green text-white border-ivory-green' 
                          : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {lvl === 'TOUS' ? 'Tous Niveaux' : lvl}
                    </button>
                  ))}
                </div>

                {/* Teacher Filter Dropdown */}
                <div className="flex items-center gap-2 pt-1 border-t border-gray-100/60">
                  <label htmlFor="course_teacher_filter" className="text-[10px] font-black text-gray-500 uppercase tracking-wider">
                    Filtrer par Enseignant :
                  </label>
                  <select
                    id="course_teacher_filter"
                    aria-label="Sélectionner un enseignant spécifique"
                    value={selectedTeacherFilter}
                    onChange={(e) => setSelectedTeacherFilter(e.target.value)}
                    className="bg-white border border-gray-200 rounded-xl px-2.5 py-1 text-[11px] font-bold text-gray-700 focus:outline-none focus:ring-1 focus:ring-ivory-green cursor-pointer"
                  >
                    <option value="TOUS">Tous les enseignants</option>
                    {uniqueTeachers.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* COURSE LIST */}
              {filteredCoursesList.length === 0 ? (
                <div className="bg-white rounded-xl p-8 text-center border border-gray-100 space-y-2">
                  <BookOpen className="w-12 h-12 text-gray-300 mx-auto" />
                  <p className="text-xs text-gray-500 font-bold">Aucun cours ne correspond à vos critères.</p>
                  <button 
                    onClick={() => { setCourseSearch(''); setSelectedLevelFilter('TOUS'); setSelectedTeacherFilter('TOUS'); }} 
                    className="text-xs text-ivory-orange font-bold cursor-pointer underline"
                  >
                    Effacer les filtres
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredCoursesList.map(c => (
                    <div 
                      key={c.id}
                      className="bg-white rounded-2xl border border-gray-100 hover:border-emerald-200 transition-card shadow-2xs overflow-hidden flex flex-col"
                    >
                      <div className="p-4 space-y-3 flex-grow">
                        <div className="flex justify-between items-start">
                          <span className="bg-emerald-50 text-ivory-green font-mono text-[9px] font-bold uppercase px-2 py-0.5 rounded">
                            {c.level}
                          </span>
                          <span className="text-ivory-orange font-mono font-black text-xs">
                            {c.price} FCFA
                          </span>
                        </div>

                        <div>
                          <h3 
                            onClick={() => handleOpenCourse(c)}
                            className="font-extrabold text-sm text-black hover:text-ivory-green cursor-pointer font-display leading-snug line-clamp-1"
                          >
                            {c.title}
                          </h3>
                          <p className="text-[11px] text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                            {c.description}
                          </p>
                        </div>

                        <div className="flex justify-between items-center text-[10px] text-gray-400 border-t border-gray-50 pt-2.5">
                          <span>Auteur : <strong className="text-gray-700">{c.teacherName}</strong></span>
                          <span className="flex items-center gap-1">⭐ {c.rating} | Enrôlés : {c.enrolledStudentsCount}</span>
                        </div>
                      </div>

                      {/* Action trigger footer */}
                      <div className="bg-gray-50/50 px-4 py-3 border-t border-gray-50 flex justify-between items-center gap-2">
                        <button 
                          onClick={() => handleOpenCourse(c)}
                          className="bg-white hover:bg-gray-100 text-gray-700 text-[11px] font-bold px-3 py-2 rounded-lg border border-gray-200 transition cursor-pointer"
                        >
                          En savoir plus
                        </button>
                        <button 
                          id={`buy_course_${c.id}`}
                          onClick={() => handleBuyCourseCheckout(c)}
                          className="bg-ivory-green hover:bg-ivory-green-dark text-white text-[11px] font-bold px-4 py-2 rounded-lg transition shadow-sm flex items-center gap-1 cursor-pointer"
                        >
                          Acheter <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* COURSE DRAWER DETAILS */}
              <AnimatePresence>
                {activeCourse && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    exit={{ opacity: 0, y: 15 }} 
                    className="bg-white border-2 border-emerald-500 rounded-2xl p-4 shadow-xl space-y-4"
                    id="active_course_detail"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[9px] bg-ivory-orange/15 text-ivory-orange px-2 py-0.5 rounded font-mono font-bold uppercase">
                          DÉTAIL COURS
                        </span>
                        <h3 className="font-extrabold text-base text-gray-800 font-display mt-1">{activeCourse.title}</h3>
                      </div>
                      <button 
                        onClick={() => { setActiveCourse(null); setActiveQuiz(null); }} 
                        className="text-xs text-gray-400 bg-gray-100 p-1.5 rounded-full hover:text-gray-800 cursor-pointer"
                      >
                        Fermer [X]
                      </button>
                    </div>

                    <div className="space-y-2 text-xs text-gray-600">
                      <p className="leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100">{activeCourse.description}</p>
                      
                      {/* Video element placeholder */}
                      {activeCourse.videoUrl && (
                        <div className="space-y-1">
                          <span className="font-bold text-[10px] text-gray-500 block">SUPPORT VIDÉO EN LIGNE (Faible Bande passante) :</span>
                          <video 
                            src={activeCourse.videoUrl} 
                            controls 
                            className="w-full bg-black rounded-lg max-h-[180px]"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}

                      <div className="flex items-center gap-3 py-2">
                        <a 
                          href={activeCourse.pdfUrl || '#'} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex items-center gap-1.5 bg-red-50 text-red-700 px-3.5 py-2 rounded-lg font-bold hover:bg-red-100 transition text-[11px]"
                        >
                          <FileText className="w-4 h-4" /> Télécharger Fiche PDF récapitulative
                        </a>
                      </div>
                    </div>

                    {/* INTERACTIVE QUIZ INTEGRATED */}
                    <div className="border-t border-gray-100 pt-3.5 space-y-3">
                      <h4 className="font-bold text-xs text-gray-800 font-display flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-emerald-600" /> Testez vos connaissances ! (Quiz Rapide)
                      </h4>

                      {activeQuiz ? (
                        <div className="bg-emerald-50/50 rounded-xl p-3.5 border border-emerald-100/50 space-y-3">
                          <h5 className="font-bold text-xs text-emerald-950 font-display leading-tight">{activeQuiz.title}</h5>
                          
                          {quizScoreResult === null ? (
                            <div className="space-y-3">
                              {/* Steps tracker */}
                              <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                                <span>Question {currentQuestionIndex + 1} de {activeQuiz.questions.length}</span>
                                <span>Note visée : 100%</span>
                              </div>

                              <div className="p-3 bg-white rounded-lg border border-emerald-100">
                                <p className="text-xs font-semibold text-gray-800 leading-snug">
                                  {activeQuiz.questions[currentQuestionIndex].questionText}
                                </p>
                              </div>

                              {/* Options */}
                              <div className="space-y-1.5">
                                {activeQuiz.questions[currentQuestionIndex].options.map((opt, oIdx) => (
                                  <button
                                    key={oIdx}
                                    onClick={() => handleSelectQuizOption(oIdx)}
                                    className={`w-full text-left p-2.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                                      activeQuizAnswers[currentQuestionIndex] === oIdx
                                        ? 'bg-ivory-orange text-white border-ivory-orange shadow-2xs'
                                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                                    }`}
                                  >
                                    <span className="font-bold font-mono mr-1">{oIdx === 0 ? 'A.' : oIdx === 1 ? 'B.' : oIdx === 2 ? 'C.' : 'D.'}</span> {opt}
                                  </button>
                                ))}
                              </div>

                              {/* Navigation quiz */}
                              <div className="flex justify-between items-center pt-2">
                                <button
                                  disabled={currentQuestionIndex === 0}
                                  onClick={() => setCurrentQuestionIndex(i => i - 1)}
                                  className="text-[10px] font-bold text-gray-500 disabled:opacity-30 cursor-pointer"
                                >
                                  Précédent
                                </button>

                                {currentQuestionIndex + 1 < activeQuiz.questions.length ? (
                                  <button
                                    disabled={activeQuizAnswers[currentQuestionIndex] === -1}
                                    onClick={() => setCurrentQuestionIndex(i => i + 1)}
                                    className="bg-ivory-green text-white text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                                  >
                                    Suivant
                                  </button>
                                ) : (
                                  <button
                                    id="submit_quiz_answers_btn"
                                    disabled={activeQuizAnswers.includes(-1)}
                                    onClick={handleSubmitActiveQuiz}
                                    className="bg-ivory-orange text-white text-[10px] font-black px-4 py-2 rounded-lg cursor-pointer shadow-sm hover:opacity-95"
                                  >
                                    Soumettre mes réponses !
                                  </button>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="text-center py-4 space-y-4 bg-white rounded-xl border border-emerald-100 p-3">
                              <div className="inline-flex p-3 bg-emerald-100 text-emerald-800 rounded-full">
                                <CheckCircle2 className="w-8 h-8" />
                              </div>
                              <h5 className="font-black text-sm text-gray-800 font-display">Quiz Terminé !</h5>
                              <p className="text-xs text-gray-500">
                                Félicitations ! Vous avez obtenu le score de : <strong className="text-emerald-700 text-sm font-mono">{quizScoreResult.score}/{quizScoreResult.total}</strong>
                              </p>
                              
                              <button 
                                onClick={() => {
                                  setQuizScoreResult(null);
                                  setActiveQuizAnswers(new Array(activeQuiz.questions.length).fill(-1));
                                  setCurrentQuestionIndex(0);
                                }} 
                                className="bg-ivory-green text-white text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                              >
                                Recommencer le test
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-[11px] text-gray-400">Aucun test rapide d'évaluation n'est configuré pour ce cours.</p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </motion.div>
          )}

          {/* 3. DOUBLE DASHBOARD FOR MULTI-ROLES (ESPACES) */}
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard_view" 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {}
              {!currentUser ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4 shadow-xs">
                  <div className="text-center space-y-2">
                    <div className="inline-flex p-3 bg-emerald-50 text-ivory-green rounded-full">
                      <UserCheck className="w-6 h-6" />
                    </div>
                    <h3 className="font-black text-base text-gray-800 font-display">Espace Membre Cohérant</h3>
                    <p className="text-xs text-gray-500 leading-normal">
                      Veuillez vous authentifier par adresse email en 2 secondes grâce à notre code OTP sécurisé.
                    </p>
                  </div>

                  {/* Mode Selector */}
                  <div className="flex border border-gray-100 rounded-xl overflow-hidden p-1 bg-gray-50/50">
                    <button 
                      onClick={() => setAuthMode('LOGIN')}
                      className={`w-1/2 text-center text-xs font-bold py-2 rounded-lg transition cursor-pointer ${authMode === 'LOGIN' ? 'bg-white text-gray-800 shadow-2xs' : 'text-gray-500'}`}
                    >
                      Se Connecter
                    </button>
                    <button 
                      onClick={() => setAuthMode('REGISTER')}
                      className={`w-1/2 text-center text-xs font-bold py-2 rounded-lg transition cursor-pointer ${authMode === 'REGISTER' ? 'bg-white text-gray-800 shadow-2xs' : 'text-gray-500'}`}
                    >
                      Créer un Compte
                    </button>
                  </div>

                  <form onSubmit={authMode === 'LOGIN' ? handleLogin : handleRegister} className="space-y-3">
                    
                    {authError && (
                      <div className="p-2.5 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{authError}</span>
                      </div>
                    )}

                    {authMode === 'REGISTER' && (
                      <>
                        <div className="space-y-1">
                          <label htmlFor="authName" className="text-[10px] font-bold text-gray-500 uppercase">Nom complet *</label>
                          <input 
                            id="authName"
                            aria-label="Nom complet obligatoire"
                            type="text" 
                            required
                            placeholder="Ex : Kouassi Kouakou"
                            value={authName}
                            onChange={(e) => setAuthName(e.target.value)}
                            className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-ivory-green focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label htmlFor="authPhone" className="text-[10px] font-bold text-gray-500 uppercase">Numéro Téléphone *</label>
                          <input 
                            id="authPhone"
                            aria-label="Numéro de téléphone obligatoire"
                            type="tel" 
                            required
                            placeholder="Ex : +225 0707..."
                            value={authPhone}
                            onChange={(e) => setAuthPhone(e.target.value)}
                            className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-ivory-green focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label htmlFor="authRoleSelection" className="text-[10px] font-bold text-gray-500 uppercase">Choisissez votre profil *</label>
                          <select
                            id="authRoleSelection"
                            aria-label="Choisissez votre profil d'utilisateur"
                            value={authRoleSelection}
                            onChange={(e) => setAuthRoleSelection(e.target.value as UserRole)}
                            className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-ivory-green focus:outline-none"
                          >
                            <option value="ELEVE">Élève (Révise, fait des tests et devoirs)</option>
                            <option value="PARENT">Parent (Suit et encourage son enfant)</option>
                            <option value="ENSEIGNANT">Enseignant (Crée ses cours et corrige)</option>
                          </select>
                        </div>

                        {authRoleSelection === 'ELEVE' && (
                          <div className="space-y-1">
                            <label htmlFor="parentEmailLink" className="text-[10px] font-bold text-gray-500 uppercase">Email du parent (Facultatif)</label>
                            <input 
                              id="parentEmailLink"
                              aria-label="Email du parent facultatif"
                              type="email" 
                              placeholder="parent@service.com"
                              value={parentEmailLink}
                              onChange={(e) => setParentEmailLink(e.target.value)}
                              className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-ivory-green focus:outline-none"
                            />
                            <p className="text-[9px] text-gray-400 leading-tight">Permet à vos parents de sécuriser vos règlements financiers de cours.</p>
                          </div>
                        )}
                      </>
                    )}

                    <div className="space-y-1">
                      <label htmlFor="authEmail" className="text-[10px] font-bold text-gray-500 uppercase">Email d'inscription *</label>
                      <input 
                        id="authEmail"
                        aria-label="Email d'inscription obligatoire"
                        type="email" 
                        required
                        placeholder="nom@exemple.ci"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-ivory-green focus:outline-none"
                      />
                    </div>

                    <button 
                      id="auth_action_submit_btn"
                      type="submit" 
                      className="w-full bg-ivory-green hover:bg-emerald-800 text-white font-black text-xs py-3 rounded-xl transition shadow cursor-pointer mt-2"
                    >
                      {authMode === 'LOGIN' ? 'Se Connecter' : 'Créer mon Compte'}
                    </button>
                  </form>

                  {/* PROMPT OTP INPUT CODE */}
                  {otpSent && (
                    <motion.div 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 space-y-3"
                    >
                      <h4 className="font-bold text-xs text-emerald-950 font-display flex items-center gap-1">
                        <Smartphone className="w-4 h-4 text-ivory-orange animate-pulse" /> Code de Sécurité OTP envoyé
                      </h4>
                      <p className="text-[10px] text-gray-600">
                        Pour faciliter le test dans notre bac à sable, nous avons pré-generé votre code ci-dessous.
                      </p>

                      {otpSimulatedMessage && (
                        <div className="bg-white p-2 border border-emerald-200 rounded-md text-[10px] font-mono font-bold text-ivory-orange text-center select-none">
                          {otpSimulatedMessage}
                        </div>
                      )}

                      <form onSubmit={handleVerifyOtp} className="space-y-2">
                        <input 
                          id="otpCode"
                          aria-label="Code de sécurité OTP à 4 chiffres"
                          type="text" 
                          placeholder="Entrez le code OTP à 4 chiffres"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs text-center font-bold tracking-widest focus:ring-1 focus:ring-ivory-green focus:outline-none"
                        />
                        <button 
                          id="verify_otp_secure_btn"
                          type="submit" 
                          className="w-full bg-ivory-orange hover:bg-opacity-90 text-white font-extrabold text-xs py-2.5 rounded-xl cursor-pointer"
                        >
                          Valider et débloquer mon Mentora !
                        </button>
                      </form>
                    </motion.div>
                  )}

                  {/* QUICK ACCESS DEV ACCOUNTS (REVIEWER SHORTCUTS) */}
                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 space-y-1.5">
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Connexion rapide démo (Un seul clic) :</p>
                    <div className="flex flex-wrap gap-1.5">
                      <button 
                        onClick={() => { setAuthEmail('koffi.kan@mentora.ci'); setAuthMode('LOGIN'); }}
                        className="text-[9px] bg-white text-gray-600 font-bold px-2 py-1 rounded border hover:text-ivory-orange transition cursor-pointer"
                      >
                        Élève (Koffi Kan)
                      </button>
                      <button 
                        onClick={() => { setAuthEmail('parent.kouame@mentora.ci'); setAuthMode('LOGIN'); }}
                        className="text-[9px] bg-white text-gray-600 font-bold px-2 py-1 rounded border hover:text-ivory-orange transition cursor-pointer"
                      >
                        Parent (Kouamé Sylvain)
                      </button>
                      <button 
                        onClick={() => { setAuthEmail('dro.yao@mentora.ci'); setAuthMode('LOGIN'); }}
                        className="text-[9px] bg-white text-gray-600 font-bold px-2 py-1 rounded border hover:text-ivory-orange transition cursor-pointer"
                      >
                        Prof (M. Dro Yao)
                      </button>
                      <button 
                        onClick={() => { setAuthEmail('admin@mentora.ci'); setAuthMode('LOGIN'); }}
                        className="text-[9px] bg-white text-gray-600 font-bold px-2 py-1 rounded border hover:text-ivory-orange transition cursor-pointer"
                      >
                        Administrateur
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  
                  {/* USER GREETINGS PROFILE CARD */}
                  <div className="bg-white p-4 rounded-xl border border-gray-100 flex items-center justify-between shadow-3xs">
                    <div className="flex items-center gap-3">
                      <img 
                        src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'} 
                        alt="Avatar" 
                        className="w-12 h-12 rounded-full object-cover border-2 border-ivory-orange"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <h4 className="font-extrabold text-sm text-gray-800 font-display">{currentUser.name}</h4>
                        <p className="text-[10px] text-gray-400">{currentUser.email}</p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <span className="text-[10px] text-gray-400 block uppercase tracking-wider font-semibold">Cagnotte Mentora</span>
                      <span className="text-sm font-black text-ivory-green font-mono">
                        {currentUser.balance || 0} FCFA
                      </span>
                    </div>
                  </div>

                  {/* 3A. STUDENT DASHBOARD VIEW */}
                  {currentUser.role === 'ELEVE' && (
                    <div className="space-y-4">
                      
                      {/* HOMEWORK SECTION (MES DEVOIRS ASSIGNÉS) */}
                      <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-3">
                        <div className="flex items-center gap-2 border-b border-gray-50 pb-2">
                          <BookCheckIcon className="w-5 h-5 text-ivory-orange" />
                          <h3 className="font-black text-sm text-gray-800 font-display">Mes Devoirs de Maison 📝</h3>
                        </div>

                        {homeworks.length === 0 ? (
                          <p className="text-[11px] text-gray-400 text-center py-4">Aucun devoir à rendre.</p>
                        ) : (
                          <div className="space-y-3">
                            {homeworks.map(hw => {
                              const matchingSubmission = homeworkSubmissions.find(s => s.homeworkId === hw.id && s.studentId === currentUser.id);
                              return (
                                <div key={hw.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs space-y-2">
                                  <div className="flex justify-between items-start">
                                    <h4 className="font-bold text-gray-800 font-display leading-tight">{hw.title}</h4>
                                    <span className="text-[9px] bg-amber-50 text-ivory-orange px-1.5 py-0.5 rounded font-bold font-mono">
                                      Échéance : {new Date(hw.dueDate).toLocaleDateString('fr-FR')}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-gray-500 leading-normal">{hw.description}</p>
                                  
                                  {matchingSubmission ? (
                                    <div className="bg-emerald-50 rounded-lg p-2.5 border border-emerald-100 flex flex-col gap-1 text-[10px]">
                                      <span className="font-bold text-emerald-800 flex items-center gap-1">
                                        <Check className="w-3.5 h-3.5" /> Devoir rendu
                                      </span>
                                      {matchingSubmission.grade ? (
                                        <p className="text-gray-700">
                                          Note : <strong className="text-emerald-700 font-mono">{matchingSubmission.grade}</strong> | <span className="italic">Commentaire : {matchingSubmission.feedback}</span>
                                        </p>
                                      ) : (
                                        <span className="text-gray-400 italic">En attente de correction par le professeur...</span>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="bg-white p-2.5 rounded-lg border border-orange-100">
                                      <button 
                                        onClick={() => setSubmitHwSelectedId(hw.id)}
                                        className="text-[10px] text-ivory-orange font-bold flex items-center gap-1 cursor-pointer"
                                      >
                                        Soumettre ma copie rédigée <ChevronRight className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* SUBMISSION ASSIGNMENT DRAWER DRAWER */}
                        {submitHwSelectedId && (
                          <motion.form 
                            initial={{ opacity: 0, height: 0 }} 
                            animate={{ opacity: 1, height: 'auto' }} 
                            onSubmit={handleHomeworkSubmission} 
                            className="bg-orange-50/50 p-3.5 border border-orange-100 rounded-xl space-y-3 mt-2"
                          >
                            <label htmlFor="submitHwFile" className="block font-bold text-xs text-orange-950">Rédiger ma copie en ligne :</label>
                            <textarea
                              id="submitHwFile"
                              aria-label="Rédiger ma copie de devoir en ligne"
                              required
                              placeholder="Écrivez le détail de vos calculs ou votre dissertation française ici..."
                              value={submitHwFile}
                              onChange={(e) => setSubmitHwFile(e.target.value)}
                              rows={4}
                              className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-ivory-green focus:outline-none"
                            />
                            <div className="flex justify-end gap-2">
                              <button 
                                type="button" 
                                onClick={() => setSubmitHwSelectedId('')} 
                                className="text-[10px] text-gray-500 px-3 py-1.5 rounded-lg font-bold"
                              >
                                Annuler
                              </button>
                              <button 
                                id="send_homework_now_btn"
                                type="submit" 
                                className="bg-ivory-green text-white font-bold text-[10px] px-4 py-1.5 rounded-lg shadow-sm"
                              >
                                Envoyer la copie
                              </button>
                            </div>
                          </motion.form>
                        )}
                      </div>

                      {/* QUIZ SCORE TRACKER (MON HISTORIQUE DE DEVOIRS ET TESTS) */}
                      <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-3">
                        <h3 className="font-bold text-sm text-gray-800 font-display flex items-center gap-1.5 border-b border-gray-50 pb-2">
                          <AwardIcon className="w-4 h-4 text-amber-500" /> Mon Carnet de Notes (Quiz réussis)
                        </h3>

                        <div className="bg-gray-50/55 p-3 rounded-xl border border-gray-100 text-xs">
                          <p className="text-gray-500 leading-normal mb-2 text-[11px]">
                            Consultez vos scores de révision rapide ci-dessous :
                          </p>
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-gray-100">
                              <span className="font-bold text-gray-700">Calcul Discriminant Delta</span>
                              <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-mono font-bold text-[10px]">
                                Score : 3/3 (Excellent)
                              </span>
                            </div>
                            <div className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-gray-100">
                              <span className="font-bold text-gray-700">Lois de Newton forces</span>
                              <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-mono font-bold text-[10px]">
                                Score : 2/2 (100%)
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>
                  )}

                  {/* 3B. PARENT DASHBOARD VIEW */}
                  {currentUser.role === 'PARENT' && (
                    <div className="space-y-4">
                      
                      <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-3 shadow-xs">
                        <div className="flex items-center gap-2 border-b border-gray-50 pb-2">
                          <Users className="w-5 h-5 text-emerald-700" />
                          <h3 className="font-black text-sm text-gray-800 font-display">Suivi Scolaire de mon Enfant 🙋🏿‍♂️</h3>
                        </div>

                        <div className="space-y-2.5">
                          <label htmlFor="parentSearchChildEmail" className="text-[10px] font-bold text-gray-500 uppercase block">Rechercher mon enfant par son email d'élève :</label>
                          <div className="flex gap-2">
                            <input 
                              id="parentSearchChildEmail"
                              aria-label="Email de l'enfant à suivre"
                              type="email" 
                              placeholder="Ex: koffi.kan@mentora.ci"
                              value={parentSearchChildEmail}
                              onChange={(e) => setParentSearchChildEmail(e.target.value)}
                              className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-ivory-green focus:outline-none flex-grow"
                            />
                            <button 
                              id="parent_search_child_btn"
                              onClick={() => handleParentSearchChild('')}
                              className="bg-ivory-orange text-white text-xs font-bold px-4 py-2 rounded-xl"
                            >
                              Suivre
                            </button>
                          </div>
                        </div>

                        {/* CHILD INFORMATION HIGHER-FIDELITY RESULT */}
                        {parentLinkedChild && (
                          <div className="p-3.5 bg-gray-50 border border-emerald-100 rounded-xl space-y-3 mt-3">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-gray-800">
                                Élève suivi : <strong className="text-emerald-800">{parentLinkedChild.name}</strong>
                              </span>
                              <span className="text-[10px] bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-full font-bold">
                                Niveau : Collège
                              </span>
                            </div>

                            {/* Kid Quiz Scores and Homework */}
                            <div className="space-y-2">
                              <span className="text-[10px] font-bold text-gray-400 block uppercase">Dernières évaluations validées :</span>
                              
                              {parentChildQuizzes.map((pq, idx) => (
                                <div key={idx} className="bg-white p-2.5 rounded-lg border border-gray-100 text-xs flex justify-between items-center">
                                  <div>
                                    <p className="font-bold text-gray-800 font-display">Calcul du Discriminant Δ (Mathématiques)</p>
                                    <p className="text-[10px] text-gray-400">Revu le : {new Date(pq.submittedAt).toLocaleDateString('fr-FR')}</p>
                                  </div>
                                  <span className="bg-emerald-50 text-emerald-800 border border-emerald-100 font-bold px-2.5 py-1 rounded font-mono">
                                    {pq.score} / {pq.totalQuestions}
                                  </span>
                                </div>
                              ))}
                            </div>

                            {/* Financial Tuition and Support Actions */}
                            <div className="pt-2 bg-emerald-900 text-white p-3 rounded-lg flex justify-between items-center">
                              <div>
                                <h4 className="font-bold text-xs font-display">Soutenir le tuteur de mon enfant</h4>
                                <p className="text-[9.5px] text-emerald-200 mt-0.5">Offrir un package de mentorat de 5h</p>
                              </div>
                              <button 
                                id="parent_donate_btn"
                                onClick={() => {
                                  setCheckoutPayload({
                                    bookingOrCourseId: 'donation_package',
                                    type: 'BOOKING',
                                    amount: 10000,
                                    title: 'Soutien éducation : Abonnement Mentora'
                                  });
                                  setCheckoutStage('INPUT');
                                }}
                                className="bg-ivory-orange text-white font-bold text-[10px] px-3 py-1.5 rounded-lg shadow-sm"
                              >
                                Payer 10.000 FCFA
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                  {/* 3C. TEACHER DASHBOARD VIEW */}
                  {currentUser.role === 'ENSEIGNANT' && (
                    <div className="space-y-4">
                      
                      {/* NEW COURSE CREATOR CONTAINER */}
                      <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-3">
                        <h3 className="font-black text-sm text-gray-800 font-display flex items-center gap-1.5 border-b border-gray-50 pb-2">
                          <Plus className="w-5 h-5 text-ivory-orange" /> Publier un Nouveau Cours
                        </h3>

                        <form onSubmit={handleCreateCourse} className="space-y-2.5">
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-0.5">
                              <label htmlFor="newCourseLevel" className="text-[9px] font-bold text-gray-400 block uppercase">Niveau d'études :</label>
                              <select 
                                id="newCourseLevel"
                                aria-label="Niveau d'études du cours"
                                value={newCourseLevel}
                                onChange={(e) => setNewCourseLevel(e.target.value as any)}
                                className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-xs"
                              >
                                <option value="Primaire">Primaire</option>
                                <option value="Collège">Collège</option>
                                <option value="Lycée">Lycée</option>
                              </select>
                            </div>
                            <div className="space-y-0.5">
                              <label htmlFor="newCoursePrice" className="text-[9px] font-bold text-gray-400 block uppercase">Tarif Module (FCFA) :</label>
                              <select 
                                id="newCoursePrice"
                                aria-label="Tarif du module en FCFA"
                                value={newCoursePrice}
                                onChange={(e) => setNewCoursePrice(e.target.value)}
                                className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-xs font-mono font-bold"
                              >
                                <option value="1000">1 000 FCFA</option>
                                <option value="1500">1 500 FCFA</option>
                                <option value="2000">2 000 FCFA</option>
                                <option value="3000">3 000 FCFA</option>
                                <option value="5000">5 000 FCFA</option>
                              </select>
                            </div>
                          </div>

                          <div className="space-y-0.5">
                            <label htmlFor="newCourseCategory" className="text-[9px] font-bold text-gray-400 block uppercase">Matière ciblé :</label>
                            <input 
                              id="newCourseCategory"
                              aria-label="Matière ciblée"
                              type="text" 
                              required
                              placeholder="Ex : Mathématiques, SVT, Physique-Chimie..."
                              value={newCourseCategory}
                              onChange={(e) => setNewCourseCategory(e.target.value)}
                              className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:ring-1 focus:ring-ivory-green focus:outline-none"
                            />
                          </div>

                          <div className="space-y-0.5">
                            <label htmlFor="newCourseTitle" className="text-[9px] font-bold text-gray-400 block uppercase">Titre du Cours :</label>
                            <input 
                              id="newCourseTitle"
                              aria-label="Titre du cours"
                              type="text" 
                              required
                              placeholder="Ex : Propriétés de Thalès"
                              value={newCourseTitle}
                              onChange={(e) => setNewCourseTitle(e.target.value)}
                              className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:ring-1 focus:ring-ivory-green focus:outline-none"
                            />
                          </div>

                          <div className="space-y-0.5">
                            <label htmlFor="newCourseDesc" className="text-[9px] font-bold text-gray-400 block uppercase">Sommaire / Syllabus du Cours :</label>
                            <textarea 
                              id="newCourseDesc"
                              aria-label="Sommaire ou syllabus du cours"
                              required
                              placeholder="Listez brièvement les notions clés pour motiver l'achat..."
                              value={newCourseDesc}
                              onChange={(e) => setNewCourseDesc(e.target.value)}
                              rows={3}
                              className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs focus:ring-1 focus:ring-ivory-green focus:outline-none"
                            />
                          </div>

                          <button 
                            id="teacher_create_course_btn"
                            type="submit" 
                            className="w-full bg-ivory-green hover:bg-emerald-900 text-white font-black text-xs py-2.5 rounded-xl cursor-pointer"
                          >
                            Mettre en vente sur le marketplace éducatif !
                          </button>
                        </form>
                      </div>

                      {/* HOMEWORK CORRECTION TABLE CARD */}
                      <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-3">
                        <h3 className="font-bold text-sm text-gray-800 font-display flex items-center gap-1.5 border-b border-gray-50 pb-2">
                          <CheckCircle2 className="w-5 h-5 text-emerald-700" /> Corriger les copies reçues
                        </h3>

                        {homeworkSubmissions.length === 0 ? (
                          <p className="text-[11px] text-gray-400 text-center py-4">Aucune copie d'élève soumise pour le moment.</p>
                        ) : (
                          <div className="space-y-3">
                            {homeworkSubmissions.map(sub => (
                              <div key={sub.id} className="p-3 bg-gray-50 border border-gray-100 rounded-xl text-xs space-y-2">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <h4 className="font-bold text-gray-800">{sub.homeworkTitle}</h4>
                                    <p className="text-[10px] text-gray-400">Par l'élève : <strong className="text-gray-700">{sub.studentName}</strong></p>
                                  </div>
                                  <span className="text-[9px] bg-emerald-50 text-emerald-800 font-bold px-1.5 py-0.5 rounded">
                                    {sub.grade ? `Corrigé : Note ${sub.grade}` : 'Non corrigé'}
                                  </span>
                                </div>

                                <div className="p-2.5 bg-white border border-gray-100 rounded text-[11px] text-gray-600 font-mono">
                                  <span className="block font-bold text-[9px] text-gray-400 uppercase">Copie Rédigée par l'élève :</span>
                                  {sub.fileUrl === 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' ? (
                                    <p className="mt-1">"Pour l'équation x² - 5x + 6 = 0: a=1, b=-5, c=6. Calculons Delta: Delta = b² - 4ac = (-5)² - 4(1)(6) = 25 - 24 = 1. Puisque Delta supérieure à 0, l'équation admet deux solutions distinctes: x1 = (-b - racine(Delta))/2a = (5 - 1)/2 = 2. x2 = (5 + 1)/2 = 3. Solutions = [2, 3]!"</p>
                                  ) : (
                                    <p className="italic mt-1">Copie vide ou sans rédaction textuelle.</p>
                                  )}
                                </div>

                                {/* Quick correction workflow */}
                                {!sub.grade ? (
                                  <div className="bg-white p-2.5 rounded-lg border border-emerald-100 space-y-2">
                                    <p className="text-[10px] font-bold text-gray-500 uppercase">Saisir l'évaluation :</p>
                                    <div className="flex gap-2">
                                      <input 
                                        type="text" 
                                        placeholder="Note (ex: A, ou 18/20)" 
                                        id={`grade_input_${sub.id}`}
                                        aria-label="Note de correction"
                                        className="bg-gray-50 border border-gray-200 rounded px-2 py-1 text-xs w-1/3 text-center"
                                      />
                                      <input 
                                        type="text" 
                                        placeholder="Votre commentaire professeur..." 
                                        id={`feedback_input_${sub.id}`}
                                        aria-label="Commentaire de correction du professeur"
                                        className="bg-gray-50 border border-gray-200 rounded px-2 py-1 text-xs flex-grow"
                                      />
                                      <button
                                        id={`submit_grade_btn_${sub.id}`}
                                        onClick={() => {
                                          const gVal = (document.getElementById(`grade_input_${sub.id}`) as HTMLInputElement)?.value;
                                          const fVal = (document.getElementById(`feedback_input_${sub.id}`) as HTMLInputElement)?.value;
                                          if (!gVal || !fVal) {
                                            alert("La note et le commentaire de l'enseignant sont requis.");
                                            return;
                                          }
                                          handleGradeSubmission(sub.id, gVal, fVal);
                                        }}
                                        className="bg-ivory-orange text-white text-[10px] font-bold px-3 py-1 rounded cursor-pointer"
                                      >
                                        Valider
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="text-[10px] text-gray-500 italic">Correction enregistrée.</p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                  {/* 3D. ADMIN CONTROL DASHBOARD */}
                  {currentUser.role === 'ADMIN' && adminMetrics && (
                    <div className="space-y-4">
                      
                      {/* STATS ANALYTICS CARDS */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-emerald-50 p-4 border border-emerald-100 rounded-xl">
                          <span className="text-[10px] text-gray-400 uppercase tracking-widest block">Volume YengaPay</span>
                          <span className="text-lg font-black font-mono text-emerald-950 flex items-center gap-1 mt-0.5">
                            {adminMetrics.revenueFCFA} FCFA
                          </span>
                        </div>
                        <div className="bg-amber-50 p-4 border border-amber-100 rounded-xl">
                          <span className="text-[10px] text-gray-400 uppercase tracking-widest block">Inscriptions Acteurs</span>
                          <span className="text-lg font-black font-mono text-amber-950 flex items-center gap-1 mt-0.5">
                            {adminMetrics.totalUsers} Utilisateurs
                          </span>
                        </div>
                      </div>

                      {/* ROLE RATIO */}
                      <div className="bg-white p-4 rounded-xl border border-gray-100 space-y-2 text-xs">
                        <h4 className="font-bold text-gray-700">Rôles enregistrés en Base :</h4>
                        <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-500">
                          <div>👨‍🏫 Professeurs : {adminMetrics.usersGroupedByRole?.ENSEIGNANT || 0}</div>
                          <div>🧒 Élèves : {adminMetrics.usersGroupedByRole?.ELEVE || 0}</div>
                          <div>👪 Parents d'élèves : {adminMetrics.usersGroupedByRole?.PARENT || 0}</div>
                          <div>👁️ Visiteurs / OTP Périphériques : {adminMetrics.usersGroupedByRole?.VISITEUR || 0}</div>
                        </div>
                      </div>

                      {/* SYSTEM MAINTENANCE CONTROLS */}
                      <div className="bg-red-50 p-4 rounded-xl border border-red-100 space-y-3">
                        <h4 className="font-bold text-red-950 font-display flex items-center gap-1 text-xs">
                          <ShieldAlert className="w-4 h-4 text-red-700" /> Actions Administrateur Systèmes
                        </h4>
                        
                        <div className="flex gap-2.5">
                          <button 
                            id="admin_reset_system_btn"
                            onClick={handleResetSystemDB}
                            className="bg-red-650 hover:bg-red-750 text-white font-bold text-[10px] px-3.5 py-2 rounded-lg transition"
                          >
                            Réinitialisation Complète d'usine (Prise en main propre)
                          </button>
                        </div>
                      </div>

                    </div>
                  )}

                </div>
              )}

            </motion.div>
          )}

          {/* 4. TUTOR RESERVATION VIEW */}
          {activeTab === 'booking' && (
            <motion.div 
              key="booking_view" 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              
              <div className="space-y-1">
                <h2 className="text-lg font-black text-gray-800 font-display tracking-tight">Mentorat Individuel Réel</h2>
                <p className="text-xs text-gray-500">Progressez plus vite avec un professeur particulier certifié à Abidjan.</p>
              </div>

              {/* LIST OF TEACHERS */}
              <div className="space-y-3">
                {qualifiedTeachersList.map(t => (
                  <div key={t.id} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-3xs space-y-3.5">
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3">
                        <img 
                          src={t.id === 'usr_teacher_2' ? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150' : 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150'}
                          alt={t.name}
                          className="w-12 h-12 rounded-full object-cover border-2 border-emerald-600"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <h4 className="font-bold text-sm text-gray-800 font-display">{t.name}</h4>
                          <span className="text-[9.5px] bg-emerald-50 text-ivory-green border border-emerald-100 rounded px-1.5 py-0.5 font-bold uppercase block w-max mt-0.5">
                            Professeur Agréé
                          </span>
                        </div>
                      </div>

                      <span className="text-xs font-black text-ivory-orange font-mono">
                        3 500 FCFA / h
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 leading-normal italic">
                      "{t.description}"
                    </p>

                    <div className="flex justify-between items-center bg-gray-50/50 p-2.5 rounded-xl border border-gray-100 gap-1">
                      <button 
                        onClick={() => handleOpenChatWithUser(t)}
                        className="bg-white hover:bg-gray-100 text-gray-600 text-[10px] font-bold px-3 py-2 rounded-lg border border-gray-200 transition inline-flex items-center gap-1 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Poser une question
                      </button>
                      <button 
                        id={`book_teacher_btn_${t.id}`}
                        onClick={() => setSelectedTeacher(t)}
                        className="bg-ivory-green hover:bg-ivory-green-dark text-white text-[10px] font-black px-4 py-2 rounded-lg transition shadow cursor-pointer"
                      >
                        Réserver un créneau
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* BOOKING CALENDAR INTERACTIVE DIALOG BOX */}
              <AnimatePresence>
                {selectedTeacher && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    exit={{ opacity: 0, y: 15 }} 
                    className="bg-white border-2 border-ivory-orange rounded-xl p-4 shadow-xl space-y-3"
                    id="booking_form_panel"
                  >
                    <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                      <span className="text-xs font-black text-gray-800 font-display">Planification cours avec {selectedTeacher.name}</span>
                      <button onClick={() => setSelectedTeacher(null)} className="text-xs text-gray-400 font-bold">Fermer</button>
                    </div>

                    <div className="space-y-2 text-xs">
                      
                      <div className="space-y-1">
                        <label htmlFor="bookingDate" className="text-[10px] font-bold text-gray-400 uppercase">1. Sélectionnez une date :</label>
                        <input 
                          id="bookingDate"
                          aria-label="Sélectionnez la date du cours de soutien"
                          type="date" 
                          value={bookingDate}
                          onChange={(e) => setBookingDate(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 font-mono"
                        />
                      </div>

                      <div className="space-y-1">
                        <label htmlFor="bookingTime" className="text-[10px] font-bold text-gray-400 uppercase">2. Choisissez l'heure :</label>
                        <select 
                          id="bookingTime"
                          aria-label="Choisissez l'heure du cours de soutien"
                          value={bookingTime}
                          onChange={(e) => setBookingTime(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 font-mono"
                        >
                          <option value="15h00 - 16h30">15h00 - 16h30</option>
                          <option value="16h30 - 18h00">16h30 - 18h00</option>
                          <option value="18h00 - 19h30">18h00 - 19h30</option>
                        </select>
                      </div>

                      <div className="bg-orange-50 p-2.5 rounded-lg border border-orange-100 flex items-center gap-1.5 text-[10px] text-orange-950 mt-1">
                        <Smartphone className="w-4 h-4 text-ivory-orange shrink-0" />
                        <span>Règlement instantané via Orange Money / MTN / Moov via le gateway sécurisé YengaPay.</span>
                      </div>

                      <button 
                        id="booking_confirm_checkout_btn"
                        onClick={handleBookTutor}
                        className="w-full bg-ivory-orange hover:bg-opacity-95 text-white font-black py-2.5 rounded-lg text-xs mt-2 cursor-pointer shadow-sm transition"
                      >
                        Valider et payer 3 500 FCFA
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </motion.div>
          )}

          {/* 5. MESSAGING CHAT COMPONENT */}
          {activeTab === 'chat' && (
            <motion.div 
              key="chat_view" 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="space-y-1">
                <h2 className="text-lg font-black text-gray-800 font-display tracking-tight">Messagerie Sécurisée</h2>
                <p className="text-xs text-gray-500">Posez vos questions à vos professeurs ou tuteurs académiques directs.</p>
              </div>

              {!currentUser ? (
                <div className="bg-white p-6 rounded-xl border border-gray-100 text-center space-y-3">
                  <MessageSquare className="w-12 h-12 text-gray-300 mx-auto" />
                  <p className="text-xs text-gray-500">Vous devez vous connecter afin d'utiliser le module de chat.</p>
                  <button 
                    onClick={() => setActiveTab('dashboard')} 
                    className="bg-ivory-green text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer"
                  >
                    Se connecter maintenant
                  </button>
                </div>
              ) : (
                <div className="bg-white border border-gray-100 rounded-2xl shadow-xs overflow-hidden flex flex-col min-h-[400px]">
                  
                  {/* Select Partner bar */}
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                    <label htmlFor="chatPartnerSelection" className="text-xs font-bold text-gray-700">
                      Discuter avec : 
                    </label>
                    <select 
                      id="chatPartnerSelection"
                      aria-label="Sélectionner l'enseignant ou tuteur pour la discussion"
                      onChange={(e) => {
                        const target = qualifiedTeachersList.find(t => t.id === e.target.value);
                        if (target) setSelectedChatPartner(target);
                      }}
                      className="bg-white border border-gray-200 rounded-lg p-1 text-[11px] max-w-[150px]"
                    >
                      <option value="">-- Choisir --</option>
                      {qualifiedTeachersList.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* ACTIVE CHAT ZONE */}
                  {selectedChatPartner ? (
                    <div className="flex-grow flex flex-col h-[300px]">
                      
                      {/* Conversations stream */}
                      <div className="flex-grow p-3 overflow-y-auto space-y-2 no-scrollbar text-xs bg-gray-50/20">
                        {chatMessages.filter(m => m.senderId === selectedChatPartner.id || m.receiverId === selectedChatPartner.id).length === 0 ? (
                          <p className="text-[10px] text-gray-400 text-center py-10">Aucun message historique. Envoyez le premier mot !</p>
                        ) : (
                          chatMessages
                            .filter(m => m.senderId === selectedChatPartner.id || m.receiverId === selectedChatPartner.id)
                            .map(m => {
                              const isMe = m.senderId === currentUser.id;
                              return (
                                <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                  <div className={`p-2.5 rounded-xl max-w-[80%] text-[11px] leading-relaxed shadow-3xs ${
                                    isMe 
                                      ? 'bg-ivory-green text-white rounded-tr-none' 
                                      : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                                  }`}>
                                    <p className="font-semibold text-[8px] opacity-75 mb-0.5">{isMe ? 'Moi' : m.senderName}</p>
                                    <p>{m.content}</p>
                                    <span className="block text-right text-[7.5px] opacity-60 mt-1 font-mono">
                                      {new Date(m.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                  </div>
                                </div>
                              );
                            })
                        )}
                      </div>

                      {/* Chat Input */}
                      <form onSubmit={handleSendChatMessage} className="p-2 border-t border-gray-100 flex gap-1.5 bg-white">
                        <input 
                          id="typedMessageInput"
                          aria-label="Saisir votre message de discussion"
                          type="text" 
                          required
                          placeholder="Écrivez votre message..."
                          value={typedMessage}
                          onChange={(e) => setTypedMessage(e.target.value)}
                          className="bg-gray-50 border border-gray-200 rounded-lg px-3.5 py-2 text-xs flex-grow focus:outline-none focus:ring-1 focus:ring-ivory-green"
                        />
                        <button 
                          id="send_chat_msg_btn"
                          type="submit" 
                          className="bg-ivory-green text-white p-2 rounded-lg cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className="flex-grow flex flex-col justify-center items-center p-8 text-center space-y-1.5 self-center">
                      <MessageSquare className="w-8 h-8 text-gray-300" />
                      <p className="text-xs text-gray-400">Sélectionnez un tuteur ou un professeur dans le menu déroulant ci-dessus pour lancer la discussion.</p>
                    </div>
                  )}

                </div>
              )}

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* --- YENGAPAY CHECKOUT DIALOG / DRAWER SIDEBAR --- */}
      <AnimatePresence>
        {checkoutPayload && currentUser && (
          <div className="absolute inset-x-0 bottom-0 top-0 z-50 bg-black/60 flex flex-col justify-end">
            <motion.div 
              initial={{ y: "100%" }} 
              animate={{ y: 0 }} 
              exit={{ y: "100%" }} 
              className="bg-white rounded-t-3xl border-t-4 border-ivory-orange p-5 max-h-[85vh] overflow-y-auto no-scrollbar space-y-4"
              id="yengapay_checkout_drawer"
            >
              {/* Header */}
              <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs bg-ivory-orange text-white px-2 py-0.5 rounded uppercase font-mono tracking-widest font-bold">
                    YengaPay Direct
                  </span>
                  <span className="text-xs font-semibold text-gray-400">Côte d'Ivoire</span>
                </div>
                <button 
                  onClick={() => { setCheckoutPayload(null); setCheckoutTransaction(null); }} 
                  className="text-gray-400 hover:text-gray-800 text-xs font-bold bg-gray-50 p-1.5 rounded-full"
                >
                  Fermer [X]
                </button>
              </div>

              {/* Status Stages */}
              {checkoutStage === 'INPUT' && (
                <div className="space-y-4 text-xs">
                  <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100">
                    <span className="text-[10px] text-gray-400 uppercase block tracking-wider">ARTICLE A PAYER :</span>
                    <strong className="text-gray-900 block font-display mt-0.5">{checkoutPayload.title}</strong>
                    <div className="mt-2 text-lg font-black text-ivory-orange font-mono">
                      {checkoutPayload.amount} FCFA
                    </div>
                  </div>

                  {/* Operator selector */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-500 uppercase block">1. Choisissez votre réseau Mobile Money :</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button 
                        onClick={() => setCheckoutOperator('ORANGE')}
                        className={`p-2 rounded-xl border-2 font-bold flex flex-col items-center justify-center transition cursor-pointer ${
                          checkoutOperator === 'ORANGE' ? 'border-amber-500 bg-amber-50 text-amber-950' : 'border-gray-150 bg-white text-gray-600'
                        }`}
                      >
                        <span className="block h-2.5 w-5 bg-orange-500 rounded-xs mb-1"></span>
                        Orange
                      </button>
                      
                      <button 
                        onClick={() => setCheckoutOperator('MTN')}
                        className={`p-2 rounded-xl border-2 font-bold flex flex-col items-center justify-center transition cursor-pointer ${
                          checkoutOperator === 'MTN' ? 'border-yellow-500 bg-yellow-50 text-yellow-950' : 'border-gray-150 bg-white text-gray-600'
                        }`}
                      >
                        <span className="block h-2.5 w-5 bg-yellow-400 rounded-xs mb-1"></span>
                        MTN
                      </button>

                      <button 
                        onClick={() => setCheckoutOperator('MOOV')}
                        className={`p-2 rounded-xl border-2 font-bold flex flex-col items-center justify-center transition cursor-pointer ${
                          checkoutOperator === 'MOOV' ? 'border-blue-500 bg-blue-50 text-blue-950' : 'border-gray-150 bg-white text-gray-600'
                        }`}
                      >
                        <span className="block h-2.5 w-5 bg-blue-500 rounded-xs mb-1"></span>
                        Moov
                      </button>
                    </div>
                  </div>

                  {/* Phone input */}
                  <div className="space-y-1">
                    <label htmlFor="checkoutPhone" className="text-[10px] font-bold text-gray-500 uppercase block">2. Entrez votre numéro Ivoirien (10 chiffres) :</label>
                    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5">
                      <span className="text-xs text-gray-400 font-mono font-bold mr-2">+225</span>
                      <input 
                        id="checkoutPhone"
                        aria-label="Numéro de paiement Ivoirien à dix chiffres"
                        type="tel" 
                        maxLength={10}
                        placeholder="0707XXXXXX"
                        value={checkoutPhone}
                        onChange={(e) => setCheckoutPhone(e.target.value)}
                        className="w-full bg-transparent border-0 py-2.5 text-xs text-gray-800 font-bold tracking-wider focus:outline-none"
                      />
                    </div>
                    <p className="text-[9px] text-gray-400 mt-0.5 leading-snug">
                      Entrez le numéro du compte de paiement qui recevra le prompt USSD de facturation.
                    </p>
                  </div>

                  {/* YengaPay Fraud guard guidelines */}
                  <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100 flex items-start gap-2 text-[9.5px] text-emerald-950 leading-relaxed">
                    <ShieldAlert className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                    <div>
                      <strong>Alerte Anti-Fraude YengaPay Actif :</strong> Signature SHA hashée obligatoire sur chaque transaction. Les faux jetons de règlement sont systématiquement refusés.
                    </div>
                  </div>

                  <button 
                    id="yengapay_submit_trigger_btn"
                    onClick={handleYengaPaySubmit}
                    disabled={checkoutPhone.length < 8}
                    className="w-full bg-ivory-green disabled:opacity-40 hover:bg-emerald-800 text-white font-black text-xs py-3 rounded-xl cursor-pointer shadow-md transition"
                  >
                    Déclencher l'appel YengaPay
                  </button>
                </div>
              )}

              {/* STAGE PIN PROMPT SIMULATOR */}
              {checkoutStage === 'PIN_PROMPT' && checkoutTransaction && (
                <div className="space-y-4 text-center text-xs py-4">
                  <div className="inline-flex p-3 bg-ivory-orange/10 text-ivory-orange rounded-full animate-bounce">
                    <Smartphone className="w-8 h-8" />
                  </div>
                  
                  <div>
                    <h4 className="font-extrabold text-sm text-gray-800 font-display">Prompt USSD Simulé sur votre Mobile</h4>
                    <p className="text-xs text-gray-500 max-w-[300px] mx-auto mt-1">
                      YengaPay a envoyé une demande de validation de <strong>{checkoutPayload.amount} FCFA</strong> sur le mobile <strong>+225 {checkoutPhone}</strong> ({checkoutOperator}).
                    </p>
                  </div>

                  <div className="bg-gray-100 p-3.5 rounded-xl border border-gray-200 max-w-[280px] mx-auto text-center space-y-1">
                    <span className="text-[10px] text-gray-400 block font-bold uppercase font-mono">Référence Transaction :</span>
                    <strong className="text-gray-700 block font-mono font-bold text-xs">{checkoutTransaction.referenceId}</strong>
                  </div>

                  <div className="space-y-2 max-w-[240px] mx-auto pt-2">
                    <p className="text-[10px] text-gray-400 font-bold uppercase">Résultat du paiement :</p>
                    <div className="flex gap-2">
                      <button 
                        id="yengapay_simulate_success_btn"
                        onClick={() => handleYengaPayValidateSimulated('SUCCESS')}
                        className="bg-emerald-600 text-white font-bold text-[10px] py-2 px-3.5 rounded-lg flex-grow cursor-pointer"
                      >
                        Simuler Saisie PIN Correcte
                      </button>
                      <button 
                        onClick={() => handleYengaPayValidateSimulated('FAILED')}
                        className="bg-red-500 text-white font-bold text-[10px] py-2 px-3.5 rounded-lg flex-grow cursor-pointer"
                      >
                        Simuler Rejet / Solde insuffisant
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STAGE SUCCESS TRANS */}
              {checkoutStage === 'SUCCESS' && (
                <div className="space-y-4 text-center text-xs py-6">
                  <div className="inline-flex p-3.5 bg-emerald-100 text-emerald-800 rounded-full">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  
                  <div>
                    <h4 className="font-black text-base text-gray-800 font-display">Opération Validée avec succès ! 🎉</h4>
                    <p className="text-xs text-gray-500 mt-1 max-w-[280px] mx-auto">
                      Le webhook sécurisé de Mentora a reçu le token de confirmation de YengaPay. L'accès à votre matière ou service de tutorat a été immédiatement débloqué en base de données.
                    </p>
                  </div>

                  <button 
                    onClick={() => { setCheckoutPayload(null); setCheckoutTransaction(null); }}
                    className="bg-ivory-green text-white font-bold text-[11px] px-5 py-2 rounded-xl"
                  >
                    Retour à mon espace
                  </button>
                </div>
              )}

              {/* STAGE FAIL TRANS */}
              {checkoutStage === 'FAILED' && (
                <div className="space-y-4 text-center text-xs py-6">
                  <div className="inline-flex p-3.5 bg-red-100 text-red-800 rounded-full">
                    <AlertCircle className="w-10 h-10" />
                  </div>
                  
                  <div>
                    <h4 className="font-black text-sm text-gray-800 font-display">Paiement Échoué ou Annulé</h4>
                    <p className="text-[11px] text-gray-500 mt-1">
                      La transaction YengaPay a été rejetée. Veuillez vérifier votre solde Mobile Money et réessayer l'action.
                    </p>
                  </div>

                  <div className="flex gap-2 justify-center max-w-[200px] mx-auto pt-2">
                    <button 
                      onClick={() => setCheckoutStage('INPUT')}
                      className="bg-ivory-orange text-white font-bold text-[10px] py-1.5 px-3 rounded"
                    >
                      Réessayer
                    </button>
                    <button 
                      onClick={() => { setCheckoutPayload(null); setCheckoutTransaction(null); }}
                      className="bg-gray-200 text-gray-700 font-bold text-[10px] py-1.5 px-3 rounded"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MOBILE TAB NAVIGATION BAR */}
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-gray-100 h-16 py-1.5 px-2 flex justify-around items-center z-30 shadow-lg">
        
        <button 
          id="nav_btn_home"
          onClick={() => setActiveTab('home')}
          className={`relative flex flex-col items-center justify-center p-1.5 flex-1 transition cursor-pointer ${activeTab === 'home' ? 'text-ivory-orange' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <Smartphone className="w-5 h-5" />
          <span className="text-[9.5px] font-bold font-display mt-0.5">Accueil</span>
        </button>

        <button 
          id="nav_btn_courses"
          onClick={() => setActiveTab('courses')}
          className={`relative flex flex-col items-center justify-center p-1.5 flex-1 transition cursor-pointer ${activeTab === 'courses' ? 'text-ivory-orange' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <BookOpen className="w-5 h-5" />
          <span className="text-[9.5px] font-bold font-display mt-0.5">Cours</span>
        </button>

        <button 
          id="nav_btn_dashboard"
          onClick={() => setActiveTab('dashboard')}
          className={`relative flex flex-col items-center justify-center p-1.5 flex-1 transition cursor-pointer ${activeTab === 'dashboard' ? 'text-ivory-orange' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <UserCheck className="w-5 h-5" />
          <span className="text-[9.5px] font-bold font-display mt-0.5">Espace</span>
        </button>

        <button 
          id="nav_btn_booking"
          onClick={() => setActiveTab('booking')}
          className={`relative flex flex-col items-center justify-center p-1.5 flex-1 transition cursor-pointer ${activeTab === 'booking' ? 'text-ivory-orange' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <Calendar className="w-5 h-5" />
          <span className="text-[9.5px] font-bold font-display mt-0.5">Tuteurs</span>
        </button>

        <button 
          id="nav_btn_chat"
          onClick={() => setActiveTab('chat')}
          className={`relative flex flex-col items-center justify-center p-1.5 flex-1 transition cursor-pointer ${activeTab === 'chat' ? 'text-ivory-orange' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <div className="relative">
            <MessageSquare className="w-5 h-5" />
            {currentUser && chatMessages.some(m => !m.isRead && m.receiverId === currentUser.id) && (
              <span className="absolute top-0 right-0 w-2 h-2 bg-ivory-orange rounded-full"></span>
            )}
          </div>
          <span className="text-[9.5px] font-bold font-display mt-0.5">Discuter</span>
        </button>

      </nav>

    </div>
  );
}

// Fallback micro icons to avoid missing imports in standard build engines
function BookCheckIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
      <path d="M6 6h10" />
      <path d="M6 10h10" />
      <path d="m9 16 2 2 4-4" />
    </svg>
  );
}
