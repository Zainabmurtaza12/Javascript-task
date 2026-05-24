const studentForm = document.getElementById("studentForm");
const studentContainer = document.getElementById("studentContainer");
const formMessage = document.getElementById("formMessage");
const recordBadge = document.getElementById("recordBadge");
const searchInput = document.getElementById("searchInput");
const filterCourse = document.getElementById("filterCourse");

const totalStudents = document.getElementById("totalStudents");
const averageAge = document.getElementById("averageAge");
const popularCourse = document.getElementById("popularCourse");
const courseCount = document.getElementById("courseCount");

const digitalClock = document.getElementById("digitalClock");
const clockDate = document.getElementById("clockDate");
const studyTimer = document.getElementById("studyTimer");
const startTimerBtn = document.getElementById("startTimerBtn");
const pauseTimerBtn = document.getElementById("pauseTimerBtn");
const resetTimerBtn = document.getElementById("resetTimerBtn");

const fields = {
    studentName: document.getElementById("studentName"),
    studentAge: document.getElementById("studentAge"),
    studentCourse: document.getElementById("studentCourse"),
    studentEmail: document.getElementById("studentEmail"),
    studentNotes: document.getElementById("studentNotes")
};

const errors = {
    studentName: document.getElementById("studentNameError"),
    studentAge: document.getElementById("studentAgeError"),
    studentCourse: document.getElementById("studentCourseError"),
    studentEmail: document.getElementById("studentEmailError"),
    studentNotes: document.getElementById("studentNotesError")
};

const students = [];
const availableCourses = [
    "Web Development",
    "App Development",
    "Graphic Design",
    "Artificial Intelligence"
];

courseCount.textContent = availableCourses.length;

function Student(name, age, course, email, notes) {
    this.id = Date.now() + Math.floor(Math.random() * 1000);
    this.name = name;
    this.age = age;
    this.course = course;
    this.email = email;
    this.notes = notes;
    this.createdAt = new Date();
}

Student.prototype.getSummary = function getSummary() {
    return `${this.name} is enrolled in ${this.course}.`;
};

const validators = {
    studentName(value) {
        if (!value.trim()) {
            return "Student name is required.";
        }

        if (value.trim().length < 3) {
            return "Name must be at least 3 characters long.";
        }

        return "";
    },
    studentAge(value) {
        if (!value.trim()) {
            return "Age is required.";
        }

        const age = Number(value);
        if (Number.isNaN(age) || age < 10 || age > 60) {
            return "Age must be between 10 and 60.";
        }

        return "";
    },
    studentCourse(value) {
        return value ? "" : "Please select a course.";
    },
    studentEmail(value) {
        if (!value.trim()) {
            return "Email is required.";
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        return emailPattern.test(value.trim()) ? "" : "Enter a valid email address.";
    },
    studentNotes(value) {
        if (!value.trim()) {
            return "Notes are required.";
        }

        if (value.trim().length < 12) {
            return "Notes should be at least 12 characters.";
        }

        return "";
    }
};

function setError(fieldName, message) {
    errors[fieldName].textContent = message;
    fields[fieldName].classList.toggle("field-error", Boolean(message));
}

function validateField(fieldName) {
    const message = validators[fieldName](fields[fieldName].value);
    setError(fieldName, message);
    return !message;
}

function validateForm() {
    return Object.keys(fields).every((fieldName) => validateField(fieldName));
}

function formatTimeUnit(unit) {
    return String(unit).padStart(2, "0");
}

function formatDate(date) {
    return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

function formatClock(date) {
    return `${formatTimeUnit(date.getHours())}:${formatTimeUnit(date.getMinutes())}:${formatTimeUnit(date.getSeconds())}`;
}

function updateClock() {
    const now = new Date();
    digitalClock.textContent = formatClock(now);
    clockDate.textContent = formatDate(now);
}

let timerSeconds = 0;
let timerIntervalId = null;

function renderStudyTimer() {
    const hours = Math.floor(timerSeconds / 3600);
    const minutes = Math.floor((timerSeconds % 3600) / 60);
    const seconds = timerSeconds % 60;
    studyTimer.textContent = `${formatTimeUnit(hours)}:${formatTimeUnit(minutes)}:${formatTimeUnit(seconds)}`;
}

function startTimer() {
    if (timerIntervalId) {
        return;
    }

    timerIntervalId = setInterval(() => {
        timerSeconds += 1;
        renderStudyTimer();
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
}

function resetTimer() {
    pauseTimer();
    timerSeconds = 0;
    renderStudyTimer();
}

function buildStudentFromForm() {
    return new Student(
        fields.studentName.value.trim(),
        Number(fields.studentAge.value),
        fields.studentCourse.value,
        fields.studentEmail.value.trim(),
        fields.studentNotes.value.trim()
    );
}

function getFilteredStudents() {
    const query = searchInput.value.trim().toLowerCase();
    const selectedCourse = filterCourse.value;

    return students.filter((student) => {
        const matchesQuery =
            student.name.toLowerCase().includes(query) ||
            student.course.toLowerCase().includes(query);
        const matchesCourse = selectedCourse === "All" || student.course === selectedCourse;
        return matchesQuery && matchesCourse;
    });
}

function getMostPopularCourse() {
    if (!students.length) {
        return "None";
    }

    const courseCounter = students.reduce((accumulator, student) => {
        accumulator[student.course] = (accumulator[student.course] || 0) + 1;
        return accumulator;
    }, {});

    return Object.entries(courseCounter).sort((left, right) => right[1] - left[1])[0][0];
}

function updateStats() {
    totalStudents.textContent = students.length;
    averageAge.textContent = students.length
        ? Math.round(students.reduce((sum, student) => sum + student.age, 0) / students.length)
        : 0;
    popularCourse.textContent = getMostPopularCourse();
    recordBadge.textContent = `${students.length} Student${students.length === 1 ? "" : "s"}`;
}

function renderStudents() {
    const filteredStudents = getFilteredStudents();

    if (!filteredStudents.length) {
        const isFiltering = searchInput.value.trim() || filterCourse.value !== "All";
        studentContainer.innerHTML = `
            <article class="empty-state">
                <div>
                    <h3>${isFiltering ? "No matching students found" : "No students added yet"}</h3>
                    <p>${
                        isFiltering
                            ? "Try another search or add a new student record."
                            : "Your student cards will appear here after form submission."
                    }</p>
                </div>
            </article>
        `;
        return;
    }

    studentContainer.innerHTML = filteredStudents
        .map((student, index) => {
            const createdTime = student.createdAt.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit"
            });

            return `
                <article class="student-card">
                    <div class="student-card-head">
                        <div>
                            <h3>${index + 1}. ${student.name}</h3>
                            <p>${student.getSummary()}</p>
                        </div>
                        <span class="student-course-tag">${student.course}</span>
                    </div>

                    <div class="student-card-meta">
                        <span>Age: ${student.age}</span>
                        <span>Email: ${student.email}</span>
                        <span>Added: ${createdTime}</span>
                    </div>

                    <p>${student.notes}</p>

                    <div class="student-card-actions">
                        <button class="delete-btn" data-student-id="${student.id}">Delete</button>
                    </div>
                </article>
            `;
        })
        .join("");
}

function resetFormState() {
    Object.keys(fields).forEach((fieldName) => setError(fieldName, ""));
}

studentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formMessage.textContent = "";

    if (!validateForm()) {
        formMessage.textContent = "Please fix the highlighted fields before adding a student.";
        return;
    }

    const student = buildStudentFromForm();
    students.unshift(student);
    updateStats();
    renderStudents();

    formMessage.textContent = `${student.name} added successfully.`;
    studentForm.reset();
    resetFormState();
});

studentForm.addEventListener("reset", () => {
    formMessage.textContent = "";

    setTimeout(() => {
        resetFormState();
    }, 0);
});

Object.keys(fields).forEach((fieldName) => {
    const eventName = fieldName === "studentCourse" ? "change" : "input";
    fields[fieldName].addEventListener(eventName, () => validateField(fieldName));
});

searchInput.addEventListener("input", renderStudents);
filterCourse.addEventListener("change", renderStudents);

studentContainer.addEventListener("click", (event) => {
    const deleteButton = event.target.closest(".delete-btn");

    if (!deleteButton) {
        return;
    }

    const studentId = Number(deleteButton.dataset.studentId);
    const studentIndex = students.findIndex((student) => student.id === studentId);

    if (studentIndex === -1) {
        return;
    }

    const [removedStudent] = students.splice(studentIndex, 1);
    updateStats();
    renderStudents();
    formMessage.textContent = `${removedStudent.name} removed from the dashboard.`;
});

startTimerBtn.addEventListener("click", startTimer);
pauseTimerBtn.addEventListener("click", pauseTimer);
resetTimerBtn.addEventListener("click", resetTimer);

updateClock();
renderStudyTimer();
updateStats();
renderStudents();
setInterval(updateClock, 1000);
