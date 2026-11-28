/* =========================================================================
1. استيراد وربط قاعدة البيانات السحابية (Firebase & Cloud Firestore)
   ========================================================================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { 
    getFirestore, collection, addDoc, deleteDoc, doc, updateDoc, onSnapshot, setDoc 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// إعدادات الربط الخاصة بمشروعك (rehlat-altafawoq)
const firebaseConfig = {
    apiKey: "AIzaSyB5sIJShSEpqQjiTFqPj4EJ8Z7Ivy9N16I",
    authDomain: "rehlat-altafawoq.firebaseapp.com",
    projectId: "rehlat-altafawoq",
    storageBucket: "rehlat-altafawoq.firebasestorage.app",
    messagingSenderId: "37230018728",
    appId: "1:37230018728:web:8dbd73cd9d753d15a8029d"
};

// تهيئة التطبيق وقاعدة البيانات
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/* =========================================================================
2. الإعدادات وكلمات المرور (Configuration & Credentials)
   ========================================================================= */
const CREDENTIALS = {
    admin: "admin123",   // رمز دخول جهاد (المعلمة)
    student: "2026"      // رمز دخول ميرفت (الطالبة)
};

// تعريف المواد الدراسية الستة
const SUBJECTS = [
    { id: "physics", name: "الفيزياء", emoji: "⚡" },
    { id: "chemistry", name: "الكيمياء", emoji: "🧪" },
    { id: "biology", name: "الأحياء", emoji: "🧬" },
    { id: "arabic", name: "اللغة العربية", emoji: "📖" },
    { id: "english", name: "اللغة الإنجليزية", emoji: "🌍" },
    { id: "second_lang", name: "اللغة الثانية", emoji: "🗣️" }
];

// قائمة رسائل تشجيعية تلقائية
const DEFAULT_QUOTES = [
    "كل خطوة صغيرة بتاخديها النهاردة بتقربك لحلمك.. استمري يا ميرفت! 🪻",
    "تعب المذاكرة مؤقت، لكن فرحة النجاح والمجموع الكبير بتعيش العمر كله ✨",
    "أنتِ قدها وقدود، ركزي في درس النهاردة وسيبي الباقي على ربنا 💪",
    "الفيزياء والكيمياء محتاجين هدوء وتركيز، خدي نفس عميق وابدئي بسم الله 🌟",
    "فخورة بيكِ وبمجهودك كل يوم.. كملي يا بطلة الثانوية العامة 🎓",
    "النجاح مش ضربة حظ، النجاح هو التزامك النهاردة وأنتِ بتذاكري خطوة بخطوة 📚"
];

/* =========================================================================
3. متغيرات البيانات والمزامنة اللحظية (Real-time State)
   ========================================================================= */
let lessonsData = [];
let customMotivation = "";
let currentSubjectId = null;
let currentRole = null;
let editingLessonId = null; // لتتبع الدرس الجاري تعديله حالياً

// الاستماع اللحظي لتغييرات الدروس في قاعدة البيانات (Real-time Listener)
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

// الاستماع اللحظي للرسالة التشجيعية الخاصة من جهاد
onSnapshot(doc(db, "settings", "motivation"), (docSnap) => {
    if (docSnap.exists()) {
        customMotivation = docSnap.data().text || "";
    }
    if (currentRole === "student") {
        updateMotivationBanner();
    }
});

/* =========================================================================
4. أدوات معالجة الروابط والصور الذكية (Smart URL & Thumbnail Helpers)
   ========================================================================= */
// تحويل رابط Google Drive إلى رابط تحميل مباشر
function convertDriveToDirectDownload(url) {
    if (!url) return "";
    const fileIdMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/id=([a-zA-Z0-9_-]+)/);
    if (fileIdMatch && fileIdMatch[1]) {
        return `https://drive.google.com/uc?export=download&id=${fileIdMatch[1]}`;
    }
    return url;
}

// استخراج صورة الفيديو المصغرة تلقائياً من أي رابط يوتيوب
function getYouTubeThumbnail(url) {
    if (!url) return "";
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(regExp);
    if (match && match[1]) {
        return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
    }
    return "";
}

// تحويل رابط صورة مرفوعة على Google Drive إلى رابط صورة مباشر للعرض
function normalizeImageUrl(url) {
    if (!url) return "";
    const driveMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/id=([a-zA-Z0-9_-]+)/);
    if (driveMatch && driveMatch[1]) {
        return `https://lh3.googleusercontent.com/d/${driveMatch[1]}`;
    }
    return url;
}

/* =========================================================================
5. عناصر واجهة المستخدم وتسجيل الدخول (DOM & Authentication)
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
            welcomeBadge.textContent = "أهلاً م. جهاد 👩‍💻";
            adminDashboard.classList.remove("hidden");
            renderAdminDashboard();
        } else {
            welcomeBadge.textContent = "أهلاً بالبطلة ميرفت 🎓";
            studentDashboard.classList.remove("hidden");
            renderStudentDashboard();
        }
    } else {
        loginError.textContent = "رمز الدخول غير صحيح، تأكدي وحاولي مرة أخرى!";
    }
});

logoutBtn.addEventListener("click", () => {
    currentRole = null;
    currentSubjectId = null;
    resetFormMode();
    mainHeader.classList.add("hidden");
    adminDashboard.classList.add("hidden");
    studentDashboard.classList.add("hidden");
    loginScreen.classList.remove("hidden");
});

/* =========================================================================
6. وظائف لوحة تحكم جهاد (Admin Functions)
   ========================================================================= */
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

    lessonsData.slice().reverse().forEach(lesson => {
        const subjectObj = SUBJECTS.find(s => s.id === lesson.subject);
        const item = document.createElement("div");
        item.className = "manage-item";
        item.innerHTML = `
            <div class="manage-item-info">
                <span>${subjectObj ? subjectObj.emoji + " " + subjectObj.name : ""} ${lesson.completed ? "✅ (مكتمل)" : ""}</span>
                <h4>${lesson.title}</h4>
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

// تعبئة النموذج ببيانات الدرس لتعديله
window.startEditLesson = function(id) {
    const lesson = lessonsData.find(l => l.id === id);
    if (!lesson) return;

    editingLessonId = id;
    document.getElementById("subject-select").value = lesson.subject;
    document.getElementById("lesson-title").value = lesson.title || "";
    document.getElementById("video-url").value = lesson.videoUrl || "";
    document.getElementById("drive-url").value = lesson.driveUrl || "";
    
    const coverInput = document.getElementById("cover-url");
    if (coverInput) coverInput.value = lesson.coverUrl || "";

    const formSection = document.querySelector(".form-section");
    const formTitle = formSection.querySelector(".card-header h3");
    const submitBtn = document.querySelector("#add-lesson-form button[type='submit']");

    formTitle.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> تعديل بيانات الدرس أو الكتاب`;
    submitBtn.innerHTML = `<i class="fa-solid fa-check"></i> حفظ التعديلات`;
    submitBtn.style.backgroundColor = "var(--success-color)";

    // إضافة زر إلغاء التعديل إن لم يكن موجوداً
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

// إعادة النموذج لوضع الإضافة العادي
function resetFormMode() {
    editingLessonId = null;
    const form = document.getElementById("add-lesson-form");
    if (form) form.reset();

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

// إضافة أو تعديل درس/كتاب في قاعدة البيانات السحابية
document.getElementById("add-lesson-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = e.target.querySelector("button[type='submit']");
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...`;

    try {
        const subject = document.getElementById("subject-select").value;
        const title = document.getElementById("lesson-title").value.trim();
        const videoUrl = document.getElementById("video-url").value.trim();
        const rawDriveUrl = document.getElementById("drive-url").value.trim();
        const coverInput = document.getElementById("cover-url");
        const rawCoverUrl = coverInput ? coverInput.value.trim() : "";

        const directDriveUrl = convertDriveToDirectDownload(rawDriveUrl);
        const finalCoverUrl = normalizeImageUrl(rawCoverUrl) || getYouTubeThumbnail(videoUrl);

        if (editingLessonId) {
            // حفظ التعديلات على المستند الحالي
            await updateDoc(doc(db, "lessons", editingLessonId), {
                subject: subject,
                title: title,
                videoUrl: videoUrl,
                driveUrl: directDriveUrl,
                coverUrl: finalCoverUrl
            });
            resetFormMode();
            alert("تم حفظ التعديلات بنجاح! ✨");
        } else {
            // إضافة مستند جديد
            await addDoc(collection(db, "lessons"), {
                subject: subject,
                title: title,
                videoUrl: videoUrl,
                driveUrl: directDriveUrl,
                coverUrl: finalCoverUrl,
                completed: false,
                createdAt: Date.now()
            });
            e.target.reset();
            alert("تم نشر المحتوى على السحابة بنجاح وسيظهر لميرفت فوراً! 🪻");
        }
    } catch (error) {
        console.error("Error saving lesson:", error);
        alert("حدث خطأ أثناء الحفظ، تأكدي من الاتصال بالإنترنت.");
    } finally {
        submitBtn.disabled = false;
        if (!editingLessonId) {
            submitBtn.innerHTML = `<i class="fa-solid fa-plus"></i> نشر الدرس الآن`;
        }
    }
});

// حذف درس من قاعدة البيانات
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

// تحديث الرسالة التشجيعية الخاصة لميرفت في قاعدة البيانات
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
7. وظائف واجهة الطالبة ميرفت (Student Dashboard Functions)
   ========================================================================= */
function renderStudentDashboard() {
    updateMotivationBanner();
    updateOverallProgress();
    renderSubjectsGrid();

    document.getElementById("subjects-view").classList.remove("hidden");
    document.getElementById("subject-details-view").classList.add("hidden");
}

function updateMotivationBanner() {
    const textEl = document.getElementById("motivation-text");
    const sourceEl = document.getElementById("motivation-source");

    if (customMotivation) {
        sourceEl.textContent = "رسالة خاصة من أختك جهاد 🪻";
        textEl.textContent = customMotivation;
    } else {
        sourceEl.textContent = "رسالة تحفيزية ليكِ ✨";
        const randomIndex = Math.floor(Math.random() * DEFAULT_QUOTES.length);
        textEl.textContent = DEFAULT_QUOTES[randomIndex];
    }
}

document.getElementById("next-quote-btn").addEventListener("click", () => {
    const textEl = document.getElementById("motivation-text");
    const sourceEl = document.getElementById("motivation-source");
    sourceEl.textContent = "جرعة طاقة إيجابية ✨";
    const randomIndex = Math.floor(Math.random() * DEFAULT_QUOTES.length);
    textEl.textContent = DEFAULT_QUOTES[randomIndex];
});

function updateOverallProgress() {
    const total = lessonsData.length;
    const completed = lessonsData.filter(l => l.completed).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById("student-overall-percent").textContent = `${percent}%`;
    document.getElementById("student-overall-bar").style.width = `${percent}%`;
}

function renderSubjectsGrid() {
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
                <span class="subject-count">${completedCount} / ${totalCount} دروس</span>
            </div>
            <h4>${subject.name}</h4>
            <div class="progress-bar-bg">
                <div class="progress-bar-fill" style="width: ${percent}%;"></div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function openSubjectDetails(subjectId) {
    currentSubjectId = subjectId;
    const subjectObj = SUBJECTS.find(s => s.id === subjectId);

    document.getElementById("subjects-view").classList.add("hidden");
    document.getElementById("subject-details-view").classList.remove("hidden");
    document.getElementById("current-subject-title").textContent = `${subjectObj.emoji} ${subjectObj.name}`;

    renderSubjectLessons();
}

function renderSubjectLessons() {
    const container = document.getElementById("student-lessons-container");
    container.innerHTML = "";

    const filteredLessons = lessonsData.filter(l => l.subject === currentSubjectId);

    if (filteredLessons.length === 0) {
        container.innerHTML = `
            <div class="card" style="grid-column: 1 / -1; text-align: center;">
                <p style="color: var(--text-muted);">لم يتم إضافة دروس أو ملخصات في هذه المادة حتى الآن 🪻</p>
            </div>
        `;
        return;
    }

    filteredLessons.forEach(lesson => {
        const card = document.createElement("div");
        card.className = `lesson-card ${lesson.completed ? "completed" : ""}`;

        // عرض صورة الغلاف إن وجدت (سواء مخصصة أو مسحوبة من يوتيوب)
        const coverSrc = lesson.coverUrl || getYouTubeThumbnail(lesson.videoUrl);
        const coverHtml = coverSrc 
            ? `<img src="${coverSrc}" alt="${lesson.title}" class="lesson-cover" onerror="this.style.display='none'">` 
            : "";

        let linksHtml = `<div class="links-row">`;
        if (lesson.videoUrl) {
            linksHtml += `
                <a href="${lesson.videoUrl}" target="_blank" class="btn btn-outline">
                    <i class="fa-brands fa-youtube"></i> مشاهدة الشرح
                </a>
            `;
        }
        if (lesson.driveUrl) {
            linksHtml += `
                <a href="${lesson.driveUrl}" target="_blank" class="btn btn-download">
                    <i class="fa-solid fa-file-arrow-down"></i> تحميل الملخص
                </a>
            `;
        }
        linksHtml += `</div>`;

        card.innerHTML = `
            <div>
                ${coverHtml}
                <h4>${lesson.title}</h4>
            </div>
            <div class="lesson-actions">
                ${(lesson.videoUrl || lesson.driveUrl) ? linksHtml : ""}
                <button class="btn btn-complete ${lesson.completed ? "done" : ""}" onclick="toggleLessonComplete('${lesson.id}', ${lesson.completed})">
                    <i class="fa-solid ${lesson.completed ? "fa-circle-check" : "fa-check"}"></i>
                    <span>${lesson.completed ? "تمت المذاكرة بنجاح 🎉" : "تحديد كمكتمل"}</span>
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

// تحديث حالة إتمام الدرس في قاعدة البيانات السحابية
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