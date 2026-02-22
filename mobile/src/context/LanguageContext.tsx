import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loadLanguage, saveLanguage } from "../services/storage";

type AppLanguage = "en" | "ar";

const ARABIC_TRANSLATIONS: Record<string, string> = {
  Light: "فاتح",
  Dark: "داكن",
  Logout: "تسجيل الخروج",
  Settings: "الإعدادات",
  Notifications: "الإشعارات",
  Flights: "الرحلات",
  Requests: "الطلبات",
  Queue: "الطابور",
  Complaints: "الشكاوى",
  Scope: "النطاق",
  Reports: "التقارير",
  "App Settings": "إعدادات التطبيق",
  Language: "اللغة",
  Theme: "المظهر",
  "Current language": "اللغة الحالية",
  English: "الإنجليزية",
  Arabic: "العربية",
  "Switch to Arabic": "التبديل إلى العربية",
  "Switch to English": "التبديل إلى الإنجليزية",
  "Flight Operations": "عمليات الطيران",
  "Minimal and role-aware access for TRC, service providers, and supervisors.":
    "دخول مبسط حسب الدور لموظف TRC ومزود الخدمة والمشرف.",
  "Welcome back": "مرحبًا بعودتك",
  "Sign in and get routed to your operational dashboard.":
    "سجّل الدخول ليتم توجيهك إلى لوحة التشغيل الخاصة بك.",
  Email: "البريد الإلكتروني",
  Password: "كلمة المرور",
  "Enter password": "أدخل كلمة المرور",
  Login: "تسجيل الدخول",
  "Create a new account": "إنشاء حساب جديد",
  "Login failed": "فشل تسجيل الدخول",
  "Unable to login": "تعذر تسجيل الدخول",
  "Create Account": "إنشاء حساب",
  "Use guided choices to avoid mismatched data.": "استخدم اختيارات موجهة لتجنب عدم تطابق البيانات.",
  "Full Name": "الاسم الكامل",
  "At least 6 characters": "6 أحرف على الأقل",
  Role: "الدور",
  Location: "الموقع",
  Company: "الشركة",
  "Service Function": "وظيفة الخدمة",
  "Supervisor Level": "مستوى الإشراف",
  "Missing fields": "حقول ناقصة",
  "Name, email, and password are required.": "الاسم والبريد الإلكتروني وكلمة المرور مطلوبة.",
  "Weak password": "كلمة مرور ضعيفة",
  "Password must be at least 6 characters.": "يجب أن تكون كلمة المرور 6 أحرف على الأقل.",
  "Select at least one scope value.": "اختر قيمة نطاق واحدة على الأقل.",
  "Please select company first.": "من فضلك اختر الشركة أولاً.",
  Stand: "الستاند",
  "Stand must be exactly 3 letters or numbers.": "الستاند يجب أن يكون 3 أحرف أو أرقام بالضبط.",
  "Unable to create account": "تعذر إنشاء الحساب",
  "Registration failed": "فشل التسجيل",
  "Already have an account? Login": "لديك حساب بالفعل؟ سجل الدخول",
  TRC: "موظف TRC",
  PROVIDER: "مزود خدمة",
  SUPERVISOR: "مشرف",
  "Service Provider": "مزود خدمة",
  Supervisor: "مشرف",
  "Flight owner and service requester": "مالك الرحلة ومقدم طلب الخدمة",
  "Acknowledges and executes requested services": "يستقبل وينفذ الخدمات المطلوبة",
  "Monitors scope and performance reports": "يراقب النطاق وتقارير الأداء",
  "TRC Flights": "رحلات TRC",
  "Create Flight": "إنشاء رحلة",
  "Flight No": "رقم الرحلة",
  "Aircraft Code": "رمز الطائرة",
  "Aircraft Registration": "حروف التسجيل",
  "Aircraft Type": "نوع الطائرة",
  "Operation Type": "نوع العملية",
  Origin: "المغادرة",
  Destination: "الوجهة",
  Status: "الحالة",
  "Save Flight": "حفظ الرحلة",
  Success: "نجاح",
  "Flight created": "تم إنشاء الرحلة",
  Error: "خطأ",
  "Unable to create flight": "تعذر إنشاء الرحلة",
  "No flights yet": "لا توجد رحلات بعد",
  "Create your first flight above.": "أنشئ أول رحلة من الأعلى.",
  Aircraft: "الطائرة",
  "TRC Requests": "طلبات TRC",
  "Submit Service Request": "إرسال طلب خدمة",
  "Selected Flight": "الرحلة المختارة",
  None: "لا يوجد",
  "Loading flights...": "جاري تحميل الرحلات...",
  "No flights found for this TRC account.": "لا توجد رحلات لهذا الحساب.",
  "Go to Flights screen": "الانتقال إلى شاشة الرحلات",
  Notes: "ملاحظات",
  Optional: "اختياري",
  "Submit Request": "إرسال الطلب",
  "No requests yet": "لا توجد طلبات بعد",
  "Service requests will show here.": "ستظهر طلبات الخدمة هنا.",
  Attempt: "المحاولة",
  Repeat: "إعادة",
  "Cannot repeat": "تعذر الإعادة",
  "Cancel Pending": "إلغاء المعلق",
  "Cannot cancel": "تعذر الإلغاء",
  Complaint: "شكوى",
  "Service quality issue": "مشكلة في جودة الخدمة",
  "Complaint submitted": "تم إرسال الشكوى",
  "Cannot submit complaint": "تعذر إرسال الشكوى",
  "No flight": "لا توجد رحلة",
  "Create or choose a flight first": "أنشئ رحلة أو اختر رحلة أولًا",
  "Cannot create request": "تعذر إنشاء الطلب",
  "Unknown error": "خطأ غير معروف",
  "Unable to load flights and requests": "تعذر تحميل الرحلات والطلبات",
  "Service Type": "نوع الخدمة",
  Function: "الوظيفة",
  "Provider Queue": "طابور مزود الخدمة",
  "Queue is clear": "الطابور فارغ",
  "Incoming requests will appear in real time.": "ستظهر الطلبات الواردة بشكل مباشر.",
  "Action failed": "فشل الإجراء",
  Acknowledge: "استلام",
  Start: "بدء",
  "On-site": "في الموقع",
  Complete: "إكمال",
  "Provider Complaints": "شكاوى مزود الخدمة",
  "No complaints": "لا توجد شكاوى",
  "Incoming complaints will appear here.": "ستظهر الشكاوى الواردة هنا.",
  Request: "الطلب",
  Response: "الرد",
  "Write response...": "اكتب الرد...",
  "Send Response": "إرسال الرد",
  "Cannot respond": "تعذر الرد",
  "Issue addressed and resolved.": "تمت معالجة المشكلة وحلها.",
  OPEN: "مفتوحة",
  RESOLVED: "محلولة",
  "Supervisor Scope": "نطاق المشرف",
  "No requests in your scope": "لا توجد طلبات ضمن نطاقك",
  "This dashboard is auto-filtered by your level and ownership.":
    "يتم تصفية هذه اللوحة تلقائيًا حسب مستواك ونطاق صلاحيتك.",
  "Performance Reports": "تقارير الأداء",
  "No report data": "لا توجد بيانات تقرير",
  "Try again after requests start flowing.": "حاول مرة أخرى بعد بدء تدفق الطلبات.",
  Completed: "مكتمل",
  Completion: "نسبة الإنجاز",
  "On-Time": "في الوقت",
  "By Function": "حسب الوظيفة",
  "No function data yet.": "لا توجد بيانات وظائف بعد.",
  completed: "مكتمل",
  "No notifications": "لا توجد إشعارات",
  "Updates will appear here.": "ستظهر التحديثات هنا.",
  Refresh: "تحديث",
  "Refreshing...": "جارٍ التحديث...",
  Read: "مقروء",
  "Mark as read": "تحديد كمقروء",
  "New Service Request": "طلب خدمة جديد",
  "Repeated Service Request": "طلب خدمة معاد",
  "Service Request Acknowledged": "تم استلام طلب الخدمة",
  "Service Status Updated": "تم تحديث حالة الخدمة",
  "New Complaint": "شكوى جديدة",
  "Complaint Response": "الرد على الشكوى",
  "Cannot reach API (http://localhost:4000/api). Ensure backend is running and the phone is on the same Wi-Fi as your computer.":
    "تعذر الوصول إلى الخادم. تأكد أن الخادم يعمل وأن الهاتف على نفس شبكة الواي فاي.",
  "Terminal 1": "المبنى 1",
  "Terminal 2": "المبنى 2",
  T1: "T1",
  T2: "T2",
  T3: "T3",
  Cargo: "شحن",
  "Cargo Apron": "ساحة الشحن",
  "Remote Stand": "موقف بعيد",
  EGYPTAIR: "مصر للطيران",
  "Jazeera Airways": "طيران الجزيرة",
  "Nile Air": "طيران النيل",
  "Nesma Airlines": "نسما للطيران",
  "Al Maktab Al Alami": "المكتب العالمي",
  "Aero Services": "ايرو سيرفس",
  "Ground Services": "خدمات أرضية",
  Refueling: "تزويد بالوقود",
  Catering: "تموين",
  Baggage: "أمتعة",
  Cleaning: "تنظيف",
  Maintenance: "صيانة",
  "Baggage Handling": "مناولة أمتعة",
  "Special Assistance": "مساعدة خاصة",
  ARRIVING: "قادمة",
  DEPARTING: "مغادرة",
  TRANSIT: "ترانزيت",
  ARRIVAL_ONLY: "وصول فقط",
  DEPARTURE_ONLY: "سفر فقط",
  ARRIVAL_AND_DEPARTURE: "وصول وسفر",
  GROUND_SERVICE: "خدمة أرضية",
  PENDING: "معلق",
  RECEIVED: "تم الاستلام",
  IN_PROGRESS: "قيد التنفيذ",
  ON_SITE: "في الموقع",
  COMPLETED: "مكتمل",
  CANCELLED: "ملغي",
  LOCATION: "موقع",
  FUNCTION: "وظيفة",
  COMPANY: "شركة",
  GLOBAL: "عام",
  "Cannot reach API": "تعذر الوصول إلى الخادم",
};

interface LanguageState {
  language: AppLanguage;
  isArabic: boolean;
  setLanguage: (language: AppLanguage) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageState | undefined>(undefined);

function translate(language: AppLanguage, key: string): string {
  if (language === "ar") {
    return ARABIC_TRANSLATIONS[key] ?? key;
  }
  return key;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>("en");

  useEffect(() => {
    async function bootstrapLanguage() {
      const saved = await loadLanguage();
      if (saved === "en" || saved === "ar") {
        setLanguageState(saved);
      }
    }

    bootstrapLanguage().catch(() => setLanguageState("en"));
  }, []);

  const value = useMemo<LanguageState>(
    () => ({
      language,
      isArabic: language === "ar",
      setLanguage: (nextLanguage) => {
        setLanguageState(nextLanguage);
        saveLanguage(nextLanguage).catch(() => undefined);
      },
      toggleLanguage: () => {
        const nextLanguage: AppLanguage = language === "ar" ? "en" : "ar";
        setLanguageState(nextLanguage);
        saveLanguage(nextLanguage).catch(() => undefined);
      },
      t: (key: string) => translate(language, key),
    }),
    [language],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageState {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return context;
}
