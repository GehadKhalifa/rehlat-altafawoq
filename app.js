/* =========================================================================
1. استيراد وربط قاعدة البيانات السحابية (Firebase & Cloud Firestore)
   ========================================================================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { 
    getFirestore, collection, addDoc, deleteDoc, doc, updateDoc, onSnapshot, setDoc 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyB5sIJShSEpqQjiTFqPj4EJ8Z7Ivy9N16I",
    authDomain: "rehlat-altafawoq.firebaseapp.com",
    projectId: "rehlat-altafawoq",
    storageBucket: "rehlat-altafawoq.firebasestorage.app",
    messagingSenderId: "37230018728",
    appId: "1:37230018728:web:8dbd73cd9d753d15a8029d"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/* =========================================================================
2. الإعدادات وكلمات المرور وقاموس اللغتين (AR / EN)
   ========================================================================= */
const CREDENTIALS = {
    admin: "admin123",
    student: "2026"
};

let currentLang = localStorage.getItem("rehlat_lang") || "ar";
let isDarkMode = false;

const I18N = {
    ar: {
        appTitle: "رحلة التفوق",
        loginSubtitle: "منصة المتابعة التعليمية الخاصة – مع جهاد خليفة",
        selectRoleLabel: "اختاري الحساب للدخول:",
        studentOption: "حساب الطالبة (ميرفت 🎓)",
        adminOption: "حساب المعلمة (جهاد 👩‍💻)",
        passLabel: "كلمة المرور (رمز الدخول):",
        passPlaceholder: "اكتبي رمز الدخول...",
        loginBtn: "تسجيل الدخول",
        loginError: "رمز الدخول غير صحيح، تأكدي وحاولي مرة أخرى!",
        logout: "خروج",
        welcomeAdmin: "أهلاً م. جهاد 👩‍💻",
        welcomeStudent: "أهلاً بالبطلة ميرفت 🎓",
        overallProgress: "مستوى إنجازك العام",
        subjectsTitle: "المواد الدراسية",
        backToSubjects: "العودة لكل المواد",
        lessonsCount: (done, total) => `${done} / ${total} دروس`,
        noLessons: "لا يوجد محتوى مطابق في هذا القسم حالياً 🪻",
        watchVideo: "مشاهدة الشرح",
        readBook: "قراءة الكتاب",
        download: "تحميل",
        downloadBook: "تحميل الكتاب",
        close: "إغلاق",
        markComplete: "تحديد كمكتمل",
        completedDone: "تمت المذاكرة بنجاح 🎉",
        msgFromGehad: "رسالة خاصة من أختك جهاد 🪻",
        msgMotivational: "رسالة تحفيزية ليكِ ✨",
        msgEnergy: "جرعة طاقة إيجابية ✨",
        nextLangLabel: "English",
        tabAll: "الكل",
        tabBook: "📖 الكتب",
        tabVideo: "🎥 الشروحات",
        tabSummary: "📝 الملخصات",
        searchPlaceholder: "ابحثي عن كتاب أو درس...",
        notePlaceholder: "اكتبي ملاحظتك (رقم الصفحة أو سؤال لجهاد)...",
        saveNoteTitle: "حفظ الملاحظة",
        noteSavedAlert: "تم حفظ ملاحظتك وستظهر لجهاد ✨",
        subjects: {
            physics: "الفيزياء",
            chemistry: "الكيمياء",
            biology: "الأحياء",
            arabic: "اللغة العربية",
            english: "اللغة الإنجليزية",
            second_lang: "اللغة الثانية"
        },
        quotes: [
            "كل خطوة صغيرة بتاخديها النهاردة بتقربك لحلمك.. استمري يا ميرفت! 🪻",
            "تعب المذاكرة مؤقت، لكن فرحة النجاح والمجموع الكبير بتعيش العمر كله ✨",
            "أنتِ قدها وقدود، ركزي في درس النهاردة وسيبي الباقي على ربنا 💪",
            "الفيزياء والكيمياء محتاجين هدوء وتركيز، خدي نفس عميق وابدئي بسم الله 🌟",
            "فخورة بيكِ وبمجهودك كل يوم.. كملي يا بطلة الثانوية العامة 🎓",
            "النجاح مش ضربة حظ، النجاح هو التزامك النهاردة وأنتِ بتذاكري خطوة بخطوة 📚"
        ]
    },
    en: {
        appTitle: "Rehlat Al-Tafawoq",
        loginSubtitle: "Private Educational Tracking Platform – with Gehad Khalifa",
        selectRoleLabel: "Select Account to Sign In:",
        studentOption: "Student Account (Mervat 🎓)",
        adminOption: "Teacher Account (Gehad 👩‍💻)",
        passLabel: "Access Code (Password):",
        passPlaceholder: "Enter access code...",
        loginBtn: "Sign In",
        loginError: "Incorrect access code, please try again!",
        logout: "Logout",
        welcomeAdmin: "Welcome, Eng. Gehad 👩‍💻",
        welcomeStudent: "Welcome, Champion Mervat 🎓",
        overallProgress: "Your Overall Progress",
        subjectsTitle: "Subjects",
        backToSubjects: "Back to All Subjects",
        lessonsCount: (done, total) => `${done} / ${total} Lessons`,
        noLessons: "No matching content found in this section yet 🪻",
        watchVideo: "Watch Video",
        readBook: "Read Book",
        download: "Download",
        downloadBook: "Download Book",
        close: "Close",
        markComplete: "Mark as Completed",
        completedDone: "Completed Successfully 🎉",
        msgFromGehad: "Special Message from Your Sister Gehad 🪻",
        msgMotivational: "Motivational Note for You ✨",
        msgEnergy: "Positive Energy Boost ✨",
        nextLangLabel: "عربي",
        tabAll: "All",
        tabBook: "📖 Books",
        tabVideo: "🎥 Videos",
        tabSummary: "📝 Summaries",
        searchPlaceholder: "Search for a book or lesson...",
        notePlaceholder: "Write a note (page number or question for Gehad)...",
        saveNoteTitle: "Save Note",
        noteSavedAlert: "Your note has been saved for Gehad ✨",
        subjects: {
            physics: "Physics",
            chemistry: "Chemistry",
            biology: "Biology",
            arabic: "Arabic Language",
            english: "English Language",
            second_lang: "Second Language"
        },
        quotes: [
            "Every small step you take today brings you closer to your dream.. Keep going, Mervat! 🪻",
            "Study fatigue is temporary, but the joy of success lasts a lifetime ✨",
            "You've got this! Focus on today's lesson and trust the process 💪",
            "Physics and Chemistry need calm focus—take a deep breath and begin 🌟",
            "So proud of you and your daily effort.. Keep shining, high school champion 🎓",
            "Success isn't luck; it's your commitment today, step by step 📚"
        ]
    }
};

const SUBJECTS = [
    { id: "physics", emoji: "⚡" },
    { id: "chemistry", emoji: "🧪" },
    { id: "biology", emoji: "🧬" },
    { id: "arabic", emoji: "📖" },
    { id: "english", emoji: "🌍" },
    { id: "second_lang", emoji: "🗣️" }
];

function getSubjectName(id) {
    return I18N[currentLang].subjects[id] || id;
}

/* =========================================================================
3. تطبيق اللغة والوضع الليلي
   ========================================================================= */
function applyTheme() {
    document.body.classList.toggle("dark-mode", isDarkMode);
    const icon = isDarkMode ? "fa-sun" : "fa-moon";
    document.querySelectorAll(".theme-toggle-btn").forEach(btn => {
        btn.innerHTML = `<i class="fa-solid ${icon}"></i>`;
    });
}

window.toggleDarkMode = function() {
    isDarkMode = !isDarkMode;
    localStorage.setItem("rehlat_dark", isDarkMode);
    applyTheme();
};

function applyLanguage() {
    const t = I18N[currentLang];
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll(".lang-btn-text").forEach(el => el.textContent = t.nextLangLabel);

    const logoTitle = document.querySelector(".logo-area h1");
    const logoSub = document.querySelector(".logo-area p");
    const brandTitle = document.querySelector(".brand h2");
    if (logoTitle) logoTitle.textContent = t.appTitle;
    if (logoSub) logoSub.textContent = t.loginSubtitle;
    if (brandTitle) brandTitle.textContent = t.appTitle;

    const roleLabel = document.querySelector("label[for='user-role']");
    const studentOpt = document.querySelector("#user-role option[value='student']");
    const adminOpt = document.querySelector("#user-role option[value='admin']");
    const passLabel = document.querySelector("label[for='access-code']");
    const passInput = document.getElementById("access-code");
    const loginBtnSpan = document.querySelector("#login-form button[type='submit'] span");

    if (roleLabel) roleLabel.textContent = t.selectRoleLabel;
    if (studentOpt) studentOpt.textContent = t.studentOption;
    if (adminOpt) adminOpt.textContent = t.adminOption;
    if (passLabel) passLabel.textContent = t.passLabel;
    if (passInput) passInput.placeholder = t.passPlaceholder;
    if (loginBtnSpan) loginBtnSpan.textContent = t.loginBtn;

    document.querySelectorAll("[data-i18n='logout']").forEach(el => el.textContent = t.logout);

    const progressHeading = document.querySelector(".overall-progress-card h3");
    const subjectsHeading = document.querySelector("#subjects-view .section-title");
    const backBtn = document.getElementById("back-to-subjects-btn");
    const modalDownloadBtn = document.getElementById("pdf-modal-download");
    const modalCloseBtn = document.getElementById("close-pdf-modal");
    const searchInput = document.getElementById("lesson-search-input");

    if (progressHeading) progressHeading.textContent = t.overallProgress;
    if (subjectsHeading) subjectsHeading.textContent = t.subjectsTitle;
    if (backBtn) backBtn.innerHTML = `<i class="fa-solid fa-arrow-right"></i> ${t.backToSubjects}`;
    if (modalDownloadBtn) modalDownloadBtn.innerHTML = `<i class="fa-solid fa-file-arrow-down"></i> ${t.downloadBook}`;
    if (modalCloseBtn) modalCloseBtn.innerHTML = `<i class="fa-solid fa-xmark"></i> ${t.close}`;
    if (searchInput) searchInput.placeholder = t.searchPlaceholder;

    const tabMap = { all: t.tabAll, book: t.tabBook, video: t.tabVideo, summary: t.tabSummary };
    document.querySelectorAll("#category-tabs .tab-btn").forEach(btn => {
        const type = btn.dataset.type;
        if (tabMap[type]) btn.textContent = tabMap[type];
    });

    if (currentRole === "admin") {
        welcomeBadge.textContent = t.welcomeAdmin;
        renderAdminDashboard();
    } else if (currentRole === "student") {
        welcomeBadge.textContent = t.welcomeStudent;
        updateMotivationBanner();
        renderSubjectsGrid();
        if (currentSubjectId) {
            const subjectObj = SUBJECTS.find(s => s.id === currentSubjectId);
            document.getElementById("current-subject-title").textContent = `${subjectObj.emoji} ${getSubjectName(currentSubjectId)}`;
            renderSubjectLessons();
        }
    }
}

window.toggleLanguage = function() {
    currentLang = currentLang === "ar" ? "en" : "ar";
    localStorage.setItem("rehlat_lang", currentLang);
    applyLanguage();
};

/* =========================================================================
4. متغيرات البيانات والمزامنة اللحظية
   ========================================================================= */
let lessonsData = [];
let customMotivation = "";
let currentSubjectId = null;
let currentCategoryFilter = "all";
let currentSearchQuery = "";
let currentRole = null;
let editingLessonId = null;
let uploadedCoverDataUrl = "";

onSnapshot(collection(db, "lessons"), (snapshot) => {
    lessonsData = snapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
    }));
    lessonsData.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

    if (currentRole === "admin") {
        renderAdminDashboard();
    } else if (currentRole === "student") {
        updateOverallProgress();
        renderSubjectsGrid();
        if (currentSubjectId) {
            renderSubjectLessons();
        }
    }
});

onSnapshot(doc(db, "settings", "motivation"), (docSnap) => {
    if (docSnap.exists()) {
        customMotivation = docSnap.data().text || "";
    }
    if (currentRole === "student") {
        updateMotivationBanner();
    }
});

/* =========================================================================
5. أدوات معالجة الروابط وضغط الصور
   ========================================================================= */
function extractDriveFileId(url) {
    if (!url) return "";
    const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/id=([a-zA-Z0-9_-]+)/);
    return match ? match[1] : "";
}

function convertDriveToDirectDownload(url) {
    const id = extractDriveFileId(url);
    return id ? `https://drive.google.com/uc?export=download&id=${id}` : (url || "");
}

function convertDriveToPreview(url) {
    const id = extractDriveFileId(url);
    return id ? `https://drive.google.com/file/d/${id}/preview` : (url || "");
}

function getYouTubeThumbnail(url) {
    if (!url) return "";
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(regExp);
    return (match && match[1]) ? `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg` : "";
}

function normalizeImageUrl(url) {
    const id = extractDriveFileId(url);
    return id ? `https://lh3.googleusercontent.com/d/${id}` : (url || "");
}

function compressLocalImage(file, maxWidth = 650, quality = 0.78) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement("canvas");
                let width = img.width;
                let height = img.height;

                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL("image/jpeg", quality));
            };
            img.onerror = reject;
            img.src = event.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

const coverFileInput = document.getElementById("cover-file");
const coverPreviewImg = document.getElementById("cover-preview");

if (coverFileInput) {
    coverFileInput.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        if (!file) {
            uploadedCoverDataUrl = "";
            if (coverPreviewImg) coverPreviewImg.classList.add("hidden");
            return;
        }
        try {
            uploadedCoverDataUrl = await compressLocalImage(file);
            if (coverPreviewImg) {
                coverPreviewImg.src = uploadedCoverDataUrl;
                coverPreviewImg.classList.remove("hidden");
            }
        } catch (err) {
            console.error("Image compression error:", err);
            alert("تعذر قراءة الصورة، جربي اختيار صورة أخرى.");
        }
    });
}

/* =========================================================================
6. عارض الكتب المدمج (PDF Reader Modal)
   ========================================================================= */
const pdfModal = document.getElementById("pdf-reader-modal");
const pdfModalTitle = document.getElementById("pdf-modal-title");
const pdfModalDownload = document.getElementById("pdf-modal-download");
const pdfModalIframe = document.getElementById("pdf-modal-iframe");
const closePdfModalBtn = document.getElementById("close-pdf-modal");

window.openBookReader = function(lessonId) {
    const lesson = lessonsData.find(l => l.id === lessonId);
    if (!lesson || !lesson.driveUrl) return;

    const previewUrl = convertDriveToPreview(lesson.driveUrl);
    const downloadUrl = convertDriveToDirectDownload(lesson.driveUrl);

    if (pdfModal && pdfModalIframe) {
        pdfModalTitle.textContent = lesson.title;
        pdfModalDownload.href = downloadUrl;
        pdfModalIframe.src = previewUrl;
        pdfModal.classList.remove("hidden");
        document.body.style.overflow = "hidden";
    } else {
        window.open(previewUrl, "_blank");
    }
};

function closeBookReader() {
    if (!pdfModal) return;
    pdfModal.classList.add("hidden");
    if (pdfModalIframe) pdfModalIframe.src = "";
    document.body.style.overflow = "";
}

if (closePdfModalBtn) closePdfModalBtn.addEventListener("click", closeBookReader);
if (pdfModal) {
    pdfModal.addEventListener("click", (e) => {
        if (e.target === pdfModal) closeBookReader();
    });
}

/* =========================================================================
7. تسجيل الدخول والخروج
   ========================================================================= */
const loginScreen = document.getElementById("login-screen");
const mainHeader = document.getElementById("main-header");
const adminDashboard = document.getElementById("admin-dashboard");
const studentDashboard = document.getElementById("student-dashboard");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const welcomeBadge = document.getElementById("welcome-user-badge");
const logoutBtn = document.getElementById("logout-btn");

loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const role = document.getElementById("user-role").value;
    const code = document.getElementById("access-code").value.trim();

    if (code === CREDENTIALS[role]) {
        currentRole = role;
        loginError.textContent = "";
        loginScreen.classList.add("hidden");
        mainHeader.classList.remove("hidden");
        document.getElementById("access-code").value = "";

        if (role === "admin") {
            welcomeBadge.textContent = I18N[currentLang].welcomeAdmin;
            adminDashboard.classList.remove("hidden");
            renderAdminDashboard();
        } else {
            welcomeBadge.textContent = I18N[currentLang].welcomeStudent;
            studentDashboard.classList.remove("hidden");
            renderStudentDashboard();
        }
    } else {
        loginError.textContent = I18N[currentLang].loginError;
    }
});

logoutBtn.addEventListener("click", () => {
    currentRole = null;
    currentSubjectId = null;
    resetFormMode();
    closeBookReader();
    mainHeader.classList.add("hidden");
    adminDashboard.classList.add("hidden");
    studentDashboard.classList.add("hidden");
    loginScreen.classList.remove("hidden");
});

/* =========================================================================
8. وظائف لوحة تحكم جهاد (إضافة + تصنيف + تعديل + عرض ملاحظات ميرفت)
   ========================================================================= */
function inferContentType(lesson) {
    if (lesson.contentType) return lesson.contentType;
    if (lesson.videoUrl && !lesson.driveUrl) return "video";
    if (lesson.title && lesson.title.includes("كتاب")) return "book";
    return "summary";
}

function renderAdminDashboard() {
    const total = lessonsData.length;
    const completed = lessonsData.filter(lesson => lesson.completed).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById("admin-total-lessons").textContent = total;
    document.getElementById("admin-completed-lessons").textContent = completed;
    document.getElementById("admin-progress-percent").textContent = `${percent}%`;

    const listContainer = document.getElementById("admin-lessons-list");
    listContainer.innerHTML = "";

    if (lessonsData.length === 0) {
        listContainer.innerHTML = `<p class="hint">لم يتم إضافة أي دروس بعد. ابدئي بإضافة أول درس الآن!</p>`;
        return;
    }

    const typeLabels = { book: "📖 كتاب", video: "🎥 شرح", summary: "📝 ملخص" };

    lessonsData.slice().reverse().forEach(lesson => {
        const subjectObj = SUBJECTS.find(s => s.id === lesson.subject);
        const type = inferContentType(lesson);
        const noteHtml = lesson.studentNote
            ? `<div class="admin-note-badge"><i class="fa-solid fa-comment-dots"></i> ملاحظة ميرفت: ${lesson.studentNote}</div>`
            : "";

        const item = document.createElement("div");
        item.className = "manage-item";
        item.innerHTML = `
            <div class="manage-item-info">
                <span>${subjectObj ? subjectObj.emoji + " " + getSubjectName(subjectObj.id) : ""} • ${typeLabels[type] || ""} ${lesson.completed ? "✅" : ""}</span>
                <h4>${lesson.title}</h4>
                ${noteHtml}
            </div>
            <div style="display: flex; gap: 6px; flex-shrink: 0;">
                <button class="btn-delete" style="background: var(--primary-light); color: var(--primary-color);" onclick="startEditLesson('${lesson.id}')" title="تعديل الدرس">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button class="btn-delete" onclick="deleteLesson('${lesson.id}')" title="حذف الدرس">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
        listContainer.appendChild(item);
    });
}

window.startEditLesson = function(id) {
    const lesson = lessonsData.find(l => l.id === id);
    if (!lesson) return;

    editingLessonId = id;
    uploadedCoverDataUrl = "";
    if (coverFileInput) coverFileInput.value = "";

    document.getElementById("subject-select").value = lesson.subject;
    const typeSelect = document.getElementById("content-type-select");
    if (typeSelect) typeSelect.value = inferContentType(lesson);

    document.getElementById("lesson-title").value = lesson.title || "";
    document.getElementById("video-url").value = lesson.videoUrl || "";
    document.getElementById("drive-url").value = lesson.driveUrl || "";
    
    const coverInput = document.getElementById("cover-url");
    if (coverInput) {
        if (lesson.coverUrl && lesson.coverUrl.startsWith("data:image")) {
            coverInput.value = "";
            uploadedCoverDataUrl = lesson.coverUrl;
            if (coverPreviewImg) {
                coverPreviewImg.src = lesson.coverUrl;
                coverPreviewImg.classList.remove("hidden");
            }
        } else {
            coverInput.value = lesson.coverUrl || "";
            if (coverPreviewImg) {
                if (lesson.coverUrl) {
                    coverPreviewImg.src = lesson.coverUrl;
                    coverPreviewImg.classList.remove("hidden");
                } else {
                    coverPreviewImg.classList.add("hidden");
                }
            }
        }
    }

    const formSection = document.querySelector(".form-section");
    const formTitle = formSection.querySelector(".card-header h3");
    const submitBtn = document.querySelector("#add-lesson-form button[type='submit']");

    formTitle.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> تعديل بيانات الدرس أو الكتاب`;
    submitBtn.innerHTML = `<i class="fa-solid fa-check"></i> حفظ التعديلات`;
    submitBtn.style.backgroundColor = "var(--success-color)";

    if (!document.getElementById("cancel-edit-btn")) {
        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.id = "cancel-edit-btn";
        cancelBtn.className = "btn btn-outline btn-full";
        cancelBtn.style.marginTop = "10px";
        cancelBtn.innerHTML = `<i class="fa-solid fa-xmark"></i> إلغاء التعديل`;
        cancelBtn.onclick = resetFormMode;
        submitBtn.insertAdjacentElement("afterend", cancelBtn);
    }

    formSection.scrollIntoView({ behavior: "smooth" });
};

function resetFormMode() {
    editingLessonId = null;
    uploadedCoverDataUrl = "";
    const form = document.getElementById("add-lesson-form");
    if (form) form.reset();
    if (coverPreviewImg) coverPreviewImg.classList.add("hidden");

    const formTitle = document.querySelector(".form-section .card-header h3");
    const submitBtn = document.querySelector("#add-lesson-form button[type='submit']");
    const cancelBtn = document.getElementById("cancel-edit-btn");

    if (formTitle) formTitle.innerHTML = `<i class="fa-solid fa-folder-plus"></i> إضافة درس أو ملخص جديد`;
    if (submitBtn) {
        submitBtn.innerHTML = `<i class="fa-solid fa-plus"></i> نشر الدرس الآن`;
        submitBtn.style.backgroundColor = "";
    }
    if (cancelBtn) cancelBtn.remove();
}

document.getElementById("add-lesson-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = e.target.querySelector("button[type='submit']");
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...`;

    try {
        const subject = document.getElementById("subject-select").value;
        const typeSelect = document.getElementById("content-type-select");
        const contentType = typeSelect ? typeSelect.value : "book";
        const title = document.getElementById("lesson-title").value.trim();
        const videoUrl = document.getElementById("video-url").value.trim();
        const rawDriveUrl = document.getElementById("drive-url").value.trim();
        const coverInput = document.getElementById("cover-url");
        const rawCoverUrl = coverInput ? coverInput.value.trim() : "";

        const directDriveUrl = convertDriveToDirectDownload(rawDriveUrl);
        const finalCoverUrl = uploadedCoverDataUrl || normalizeImageUrl(rawCoverUrl) || getYouTubeThumbnail(videoUrl);

        if (editingLessonId) {
            await updateDoc(doc(db, "lessons", editingLessonId), {
                subject: subject,
                contentType: contentType,
                title: title,
                videoUrl: videoUrl,
                driveUrl: directDriveUrl,
                coverUrl: finalCoverUrl
            });
            resetFormMode();
            alert("تم حفظ التعديلات بنجاح! ✨");
        } else {
            await addDoc(collection(db, "lessons"), {
                subject: subject,
                contentType: contentType,
                title: title,
                videoUrl: videoUrl,
                driveUrl: directDriveUrl,
                coverUrl: finalCoverUrl,
                completed: false,
                studentNote: "",
                createdAt: Date.now()
            });
            resetFormMode();
            alert("تم نشر المحتوى على السحابة بنجاح وسيظهر لميرفت فوراً! 🪻");
        }
    } catch (error) {
        console.error("Error saving lesson:", error);
        alert("حدث خطأ أثناء الحفظ، تأكدي من حجم الصورة أو الاتصال بالإنترنت.");
    } finally {
        submitBtn.disabled = false;
        if (!editingLessonId) {
            submitBtn.innerHTML = `<i class="fa-solid fa-plus"></i> نشر الدرس الآن`;
        }
    }
});

window.deleteLesson = async function(id) {
    if (confirm("هل أنتِ متأكدة من حذف هذا الدرس نهائياً؟")) {
        try {
            if (editingLessonId === id) resetFormMode();
            await deleteDoc(doc(db, "lessons", id));
        } catch (error) {
            console.error("Error deleting lesson:", error);
            alert("حدث خطأ أثناء الحذف.");
        }
    }
};

document.getElementById("motivation-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = document.getElementById("custom-motivation-input").value.trim();
    if (msg) {
        try {
            await setDoc(doc(db, "settings", "motivation"), {
                text: msg,
                updatedAt: Date.now()
            });
            e.target.reset();
            alert("تم تحديث الرسالة التشجيعية لميرفت أونلاين بنجاح! ❤️");
        } catch (error) {
            console.error("Error updating motivation:", error);
            alert("حدث خطأ أثناء تحديث الرسالة.");
        }
    }
});

/* =========================================================================
9. وظائف واجهة الطالبة ميرفت (التبويبات + البحث + الملاحظات)
   ========================================================================= */
function renderStudentDashboard() {
    updateMotivationBanner();
    updateOverallProgress();
    renderSubjectsGrid();

    document.getElementById("subjects-view").classList.remove("hidden");
    document.getElementById("subject-details-view").classList.add("hidden");
}

function updateMotivationBanner() {
    const t = I18N[currentLang];
    const textEl = document.getElementById("motivation-text");
    const sourceEl = document.getElementById("motivation-source");

    if (customMotivation) {
        sourceEl.textContent = t.msgFromGehad;
        textEl.textContent = customMotivation;
    } else {
        sourceEl.textContent = t.msgMotivational;
        const randomIndex = Math.floor(Math.random() * t.quotes.length);
        textEl.textContent = t.quotes[randomIndex];
    }
}

document.getElementById("next-quote-btn").addEventListener("click", () => {
    const t = I18N[currentLang];
    const textEl = document.getElementById("motivation-text");
    const sourceEl = document.getElementById("motivation-source");
    sourceEl.textContent = t.msgEnergy;
    const randomIndex = Math.floor(Math.random() * t.quotes.length);
    textEl.textContent = t.quotes[randomIndex];
});

function updateOverallProgress() {
    const total = lessonsData.length;
    const completed = lessonsData.filter(l => l.completed).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById("student-overall-percent").textContent = `${percent}%`;
    document.getElementById("student-overall-bar").style.width = `${percent}%`;
}

function renderSubjectsGrid() {
    const t = I18N[currentLang];
    const grid = document.getElementById("subjects-grid");
    grid.innerHTML = "";

    SUBJECTS.forEach(subject => {
        const subjectLessons = lessonsData.filter(l => l.subject === subject.id);
        const completedCount = subjectLessons.filter(l => l.completed).length;
        const totalCount = subjectLessons.length;
        const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

        const card = document.createElement("div");
        card.className = "subject-card";
        card.onclick = () => openSubjectDetails(subject.id);

        card.innerHTML = `
            <div class="subject-top">
                <div class="subject-emoji">${subject.emoji}</div>
                <span class="subject-count">${t.lessonsCount(completedCount, totalCount)}</span>
            </div>
            <h4>${getSubjectName(subject.id)}</h4>
            <div class="progress-bar-bg">
                <div class="progress-bar-fill" style="width: ${percent}%;"></div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function openSubjectDetails(subjectId) {
    currentSubjectId = subjectId;
    currentCategoryFilter = "all";
    currentSearchQuery = "";

    const searchInput = document.getElementById("lesson-search-input");
    if (searchInput) searchInput.value = "";
    document.querySelectorAll("#category-tabs .tab-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.type === "all");
    });

    const subjectObj = SUBJECTS.find(s => s.id === subjectId);
    document.getElementById("subjects-view").classList.add("hidden");
    document.getElementById("subject-details-view").classList.remove("hidden");
    document.getElementById("current-subject-title").textContent = `${subjectObj.emoji} ${getSubjectName(subjectId)}`;

    renderSubjectLessons();
}

window.setCategoryFilter = function(type) {
    currentCategoryFilter = type;
    document.querySelectorAll("#category-tabs .tab-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.type === type);
    });
    renderSubjectLessons();
};

window.handleLessonSearch = function(query) {
    currentSearchQuery = query.trim().toLowerCase();
    renderSubjectLessons();
};

window.saveStudentNote = async function(lessonId) {
    const input = document.getElementById(`note-input-${lessonId}`);
    if (!input) return;
    try {
        await updateDoc(doc(db, "lessons", lessonId), {
            studentNote: input.value.trim()
        });
        alert(I18N[currentLang].noteSavedAlert);
    } catch (error) {
        console.error("Error saving note:", error);
    }
};

function renderSubjectLessons() {
    const t = I18N[currentLang];
    const container = document.getElementById("student-lessons-container");
    container.innerHTML = "";

    let filteredLessons = lessonsData.filter(l => l.subject === currentSubjectId);

    if (currentCategoryFilter !== "all") {
        filteredLessons = filteredLessons.filter(l => inferContentType(l) === currentCategoryFilter);
    }

    if (currentSearchQuery) {
        filteredLessons = filteredLessons.filter(l => (l.title || "").toLowerCase().includes(currentSearchQuery));
    }

    if (filteredLessons.length === 0) {
        container.innerHTML = `
            <div class="card" style="grid-column: 1 / -1; text-align: center;">
                <p style="color: var(--text-muted);">${t.noLessons}</p>
            </div>
        `;
        return;
    }

    filteredLessons.forEach(lesson => {
        const card = document.createElement("div");
        card.className = `lesson-card ${lesson.completed ? "completed" : ""}`;

        const coverSrc = lesson.coverUrl || getYouTubeThumbnail(lesson.videoUrl);
        const clickAttr = lesson.driveUrl ? `onclick="openBookReader('${lesson.id}')" title="${t.readBook}"` : "";
        const coverHtml = coverSrc 
            ? `<img src="${coverSrc}" alt="${lesson.title}" class="lesson-cover ${lesson.driveUrl ? "clickable" : ""}" ${clickAttr} onerror="this.style.display='none'">` 
            : "";

        let linksHtml = `<div class="links-row">`;
        if (lesson.videoUrl) {
            linksHtml += `
                <a href="${lesson.videoUrl}" target="_blank" class="btn btn-outline">
                    <i class="fa-brands fa-youtube"></i> ${t.watchVideo}
                </a>
            `;
        }
        if (lesson.driveUrl) {
            const downloadUrl = convertDriveToDirectDownload(lesson.driveUrl);
            linksHtml += `
                <button type="button" class="btn btn-primary" onclick="openBookReader('${lesson.id}')">
                    <i class="fa-solid fa-book-open"></i> ${t.readBook}
                </button>
                <a href="${downloadUrl}" target="_blank" class="btn btn-download" title="${t.downloadBook}">
                    <i class="fa-solid fa-file-arrow-down"></i> ${t.download}
                </a>
            `;
        }
        linksHtml += `</div>`;

        const escapedNote = (lesson.studentNote || "").replace(/"/g, "&quot;");

        card.innerHTML = `
            <div>
                ${coverHtml}
                <h4>${lesson.title}</h4>
            </div>
            <div class="lesson-actions">
                ${(lesson.videoUrl || lesson.driveUrl) ? linksHtml : ""}
                <button class="btn btn-complete ${lesson.completed ? "done" : ""}" onclick="toggleLessonComplete('${lesson.id}', ${lesson.completed})">
                    <i class="fa-solid ${lesson.completed ? "fa-circle-check" : "fa-check"}"></i>
                    <span>${lesson.completed ? t.completedDone : t.markComplete}</span>
                </button>
                <div class="student-note-box">
                    <input type="text" id="note-input-${lesson.id}" value="${escapedNote}" placeholder="${t.notePlaceholder}">
                    <button type="button" class="btn btn-outline btn-sm" onclick="saveStudentNote('${lesson.id}')" title="${t.saveNoteTitle}">
                        <i class="fa-solid fa-floppy-disk"></i>
                    </button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

window.toggleLessonComplete = async function(lessonId, currentStatus) {
    try {
        await updateDoc(doc(db, "lessons", lessonId), {
            completed: !currentStatus
        });
    } catch (error) {
        console.error("Error updating status:", error);
        alert("حدث خطأ أثناء تحديث حالة الدرس.");
    }
};

document.getElementById("back-to-subjects-btn").addEventListener("click", () => {
    currentSubjectId = null;
    document.getElementById("subject-details-view").classList.add("hidden");
    document.getElementById("subjects-view").classList.remove("hidden");
    renderSubjectsGrid();
});

isDarkMode = false;
applyTheme();
applyLanguage();