
// ===================================
// مدرسة ملوي الثانوية بنين
// JavaScript - Main File
// ===================================

function getData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

function toggleMenu() {
    document.getElementById('navbar')?.classList.toggle('show');
}

function deleteItem(key, id) {
    if (!confirm('هل أنت متأكد من حذف هذا العنصر؟')) return;

    const data = getData(key).filter(item => item.id !== id);
    saveData(key, data);
    initializePage();
}

function makeId() {
    return Date.now().toString() + Math.random().toString(36).slice(2, 7);
}

// ===================================
// بيانات الطلاب
// ===================================

function renderStudents(search = '') {
    const students = getData('school_students');
    const table = document.getElementById('studentsTable');

    if (!table) return;

    const filtered = students.filter(student =>
        student.name.toLowerCase().includes(search.toLowerCase()) ||
        student.number.toLowerCase().includes(search.toLowerCase())
    );

    table.innerHTML = filtered.length
        ? filtered.map(student => `
            <tr>
                <td>${escapeHTML(student.name)}</td>
                <td>${escapeHTML(student.number)}</td>
                <td>${escapeHTML(student.grade)}</td>
                <td>${escapeHTML(student.phone || '-')}</td>
                <td>
                    <button class="delete-btn"
                    onclick="deleteItem('school_students','${student.id}')">
                    حذف
                    </button>
                </td>
            </tr>
        `).join('')
        : '<tr><td colspan="5">لا توجد بيانات مطابقة</td></tr>';

    const total = document.getElementById('studentsTotal');
    if (total) total.textContent = students.length + ' طالب';
}

function setupStudents() {
    const form = document.getElementById('studentForm');
    if (!form) return;

    form.addEventListener('submit', event => {
        event.preventDefault();

        const student = {
            id: makeId(),
            name: document.getElementById('studentName').value.trim(),
            number: document.getElementById('studentNumber').value.trim(),
            grade: document.getElementById('studentGrade').value,
            phone: document.getElementById('studentPhone').value.trim()
        };

        if (!student.name || !student.number || !student.grade) return;

        const students = getData('school_students');

        if (students.some(s => s.number === student.number)) {
            alert('رقم الطالب مسجل بالفعل!');
            return;
        }

        students.push(student);
        saveData('school_students', students);
        form.reset();
        renderStudents();
        alert('تم تسجيل الطالب بنجاح');
    });

    document.getElementById('studentSearch').addEventListener('input', e => {
        renderStudents(e.target.value);
    });

    renderStudents();
}

// ===================================
// بيانات المعلمين
// ===================================

function renderTeachers(search = '') {
    const list = document.getElementById('teachersList');
    if (!list) return;

    const teachers = getData('school_teachers').filter(t =>
        (t.name + ' ' + t.subject).toLowerCase().includes(search.toLowerCase())
    );

    list.innerHTML = teachers.length
        ? teachers.map(t => `
            <div class="item-card">
                <div class="item-icon">👨‍🏫</div>
                <h3>${escapeHTML(t.name)}</h3>
                <p>التخصص: ${escapeHTML(t.subject)}</p>
                <p>الهاتف: ${escapeHTML(t.phone || 'غير مسجل')}</p>
                <button class="delete-btn"
                onclick="deleteItem('school_teachers','${t.id}')">حذف المعلم</button>
            </div>
        `).join('')
        : '<div class="empty">لا يوجد معلمون مسجلون حالياً</div>';
}

function setupTeachers() {
    const form = document.getElementById('teacherForm');
    if (!form) return;

    form.addEventListener('submit', e => {
        e.preventDefault();

        const teacher = {
            id: makeId(),
            name: document.getElementById('teacherName').value.trim(),
            subject: document.getElementById('teacherSubject').value.trim(),
            phone: document.getElementById('teacherPhone').value.trim()
        };

        const teachers = getData('school_teachers');
        teachers.push(teacher);
        saveData('school_teachers', teachers);

        form.reset();
        renderTeachers();
        alert('تمت إضافة المعلم بنجاح');
    });

    document.getElementById('teacherSearch').addEventListener('input', e => {
        renderTeachers(e.target.value);
    });

    renderTeachers();
}

// ===================================
// المحاضرات والكورسات
// ===================================

function renderCourses(search = '') {
    const list = document.getElementById('coursesList');
    if (!list) return;

    const courses = getData('school_courses').filter(c =>
        (c.name + ' ' + c.teacher + ' ' + c.grade)
        .toLowerCase().includes(search.toLowerCase())
    );

    list.innerHTML = courses.length
        ? courses.map(c => `
            <div class="item-card">
                <div class="item-icon">📚</div>
                <h3>${escapeHTML(c.name)}</h3>
                <p>المعلم: ${escapeHTML(c.teacher)}</p>
                <p>الصف: ${escapeHTML(c.grade)}</p>
                ${c.link ? `<a class="btn" href="${escapeHTML(c.link)}" target="_blank" rel="noopener noreferrer">فتح المحاضرة</a>` : ''}
                <br>
                <button class="delete-btn"
                onclick="deleteItem('school_courses','${c.id}')">حذف</button>
            </div>
        `).join('')
        : '<div class="empty">لا توجد محاضرات مضافة حتى الآن</div>';
}

function setupCourses() {
    const form = document.getElementById('courseForm');
    if (!form) return;

    form.addEventListener('submit', e => {
        e.preventDefault();

        const course = {
            id: makeId(),
            name: document.getElementById('courseName').value.trim(),
            teacher: document.getElementById('courseTeacher').value.trim(),
            grade: document.getElementById('courseGrade').value,
            link: document.getElementById('courseLink').value.trim()
        };

        if (course.link && !['http:', 'https:'].includes(new URL(course.link).protocol)) {
            alert('الرابط غير صالح');
            return;
        }

        const courses = getData('school_courses');
        courses.push(course);
        saveData('school_courses', courses);

        form.reset();
        renderCourses();
        alert('تمت إضافة المحاضرة بنجاح');
    });

    document.getElementById('courseSearch').addEventListener('input', e => {
        renderCourses(e.target.value);
    });

    renderCourses();
}

// ===================================
// الحضور والغياب
// ===================================

function renderAttendanceStudents() {
    const table = document.getElementById('attendanceTable');
    if (!table) return;

    const students = getData('school_students');
    const grade = document.getElementById('attendanceGrade').value;
    const search = document.getElementById('attendanceSearch').value.toLowerCase();

    const filtered = students.filter(s =>
        (!grade || s.grade === grade) &&
        s.name.toLowerCase().includes(search)
    );

    table.innerHTML = filtered.length
        ? filtered.map(s => {
            const date = document.getElementById('attendanceDate').value;
            const record = getData('school_attendance').find(r =>
                r.studentId === s.id && r.date === date
            );

            return `
                <tr>
                    <td>${escapeHTML(s.name)}</td>
                    <td>${escapeHTML(s.grade)}</td>
                    <td>
                        <select class="status-select" id="status-${s.id}">
                            <option value="حاضر" ${record?.status === 'حاضر' ? 'selected' : ''}>حاضر</option>
                            <option value="غائب" ${record?.status === 'غائب' ? 'selected' : ''}>غائب</option>
                            <option value="متأخر" ${record?.status === 'متأخر' ? 'selected' : ''}>متأخر</option>
                        </select>
                    </td>
                    <td>
                        <button class="btn" onclick="saveAttendance('${s.id}')">حفظ</button>
                    </td>
                </tr>
            `;
        }).join('')
        : '<tr><td colspan="4">لا يوجد طلاب مطابقون. أضف الطلاب أولاً.</td></tr>';
}

function saveAttendance(studentId) {
    const date = document.getElementById('attendanceDate').value;

    if (!date) {
        alert('اختر التاريخ أولاً');
        return;
    }

    const student = getData('school_students').find(s => s.id === studentId);
    if (!student) return;

    const status = document.getElementById('status-' + studentId).value;
    let records = getData('school_attendance');

    records = records.filter(r =>
        !(r.studentId === studentId && r.date === date)
    );

    records.push({
        id: makeId(),
        studentId,
        name: student.name,
        grade: student.grade,
        date,
        status
    });

    saveData('school_attendance', records);
    renderAttendanceHistory();
    alert('تم حفظ حالة الطالب بنجاح');
}

function renderAttendanceHistory() {
    const table = document.getElementById('attendanceHistory');
    if (!table) return;

    const records = getData('school_attendance').sort((a, b) =>
        b.date.localeCompare(a.date)
    );

    table.innerHTML = records.length
        ? records.map(r => `
            <tr>
                <td>${escapeHTML(r.date)}</td>
                <td>${escapeHTML(r.name)}</td>
                <td>${escapeHTML(r.grade)}</td>
                <td>${escapeHTML(r.status)}</td>
            </tr>
        `).join('')
        : '<tr><td colspan="4">لا توجد سجلات حضور حتى الآن</td></tr>';
}

function setupAttendance() {
    const dateInput = document.getElementById('attendanceDate');
    if (!dateInput) return;

    dateInput.value = new Date().toLocaleDateString('en-CA');

    dateInput.addEventListener('change', renderAttendanceStudents);
    document.getElementById('attendanceGrade')
        .addEventListener('change', renderAttendanceStudents);
    document.getElementById('attendanceSearch')
        .addEventListener('input', renderAttendanceStudents);

    renderAttendanceStudents();
    renderAttendanceHistory();
}

// ===================================
// الأنشطة المدرسية
// ===================================

function renderActivities() {
    const list = document.getElementById('activitiesList');
    if (!list) return;

    const activities = getData('school_activities');

    const icons = {
        'رياضي': '⚽',
        'ثقافي': '📖',
        'فني': '🎨',
        'علمي': '🔬',
        'اجتماعي': '🤝'
    };

    list.innerHTML = activities.length
        ? activities.map(a => `
            <div class="item-card">
                <div class="item-icon">${icons[a.type] || '🏆'}</div>
                <h3>${escapeHTML(a.name)}</h3>
                <p>النوع: ${escapeHTML(a.type)}</p>
                <p>التاريخ: ${escapeHTML(a.date)}</p>
                <p>${escapeHTML(a.description || 'لا يوجد وصف')}</p>
                <button class="delete-btn"
                onclick="deleteItem('school_activities','${a.id}')">حذف النشاط</button>
            </div>
        `).join('')
        : '<div class="empty">لا توجد أنشطة مضافة حتى الآن</div>';
}

function setupActivities() {
    const form = document.getElementById('activityForm');
    if (!form) return;

    form.addEventListener('submit', e => {
        e.preventDefault();

        const activity = {
            id: makeId(),
            name: document.getElementById('activityName').value.trim(),
            type: document.getElementById('activityType').value,
            date: document.getElementById('activityDate').value,
            description: document.getElementById('activityDescription').value.trim()
        };

        const activities = getData('school_activities');
        activities.push(activity);
        saveData('school_activities', activities);

        form.reset();
        renderActivities();
        alert('تمت إضافة النشاط بنجاح');
    });

    renderActivities();
}

// ===================================
// إحصائيات الصفحة الرئيسية
// ===================================

function renderStatistics() {
    const studentCount = document.getElementById('studentCount');
    const teacherCount = document.getElementById('teacherCount');
    const courseCount = document.getElementById('courseCount');

    if (studentCount) studentCount.textContent = getData('school_students').length;
    if (teacherCount) teacherCount.textContent = getData('school_teachers').length;
    if (courseCount) courseCount.textContent = getData('school_courses').length;
}

// ===================================
// تشغيل الصفحة المناسبة
// ===================================

function initializePage() {
    const page = document.body.dataset.page;

    if (page === 'home') renderStatistics();
    if (page === 'students') setupStudents();
    if (page === 'teachers') setupTeachers();
    if (page === 'courses') setupCourses();
    if (page === 'attendance') setupAttendance();
    if (page === 'activities') setupActivities();
}

document.addEventListener('DOMContentLoaded', initializePage);
