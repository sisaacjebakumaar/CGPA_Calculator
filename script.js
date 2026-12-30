
// Anna University grade points
const gradePoints = {
    "O": 10,
    "A+": 9,
    "A": 8,
    "B+": 7,
    "B": 6,
    "C": 5,
    "U": 0,
    "RA": 0
};

// Load saved data
let semesters = JSON.parse(
    localStorage.getItem("annaCGPA")
) || [{ id: 1, subjects: [] }];

let nextId = Math.max(
    0,
    ...semesters.map(s => s.id)
) + 1;

const container = document.getElementById("semesterContainer");

// Save data
function saveData() {
    localStorage.setItem(
        "annaCGPA",
        JSON.stringify(semesters)
    );
}

// Calculate semester GPA
function calculateSemesterGPA(semester) {
    let totalPoints = 0;
    let totalCredits = 0;

    semester.subjects.forEach(subject => {
        // Only passed subjects count
        if (subject.grade !== "U" && subject.grade !== "RA") {
            totalPoints +=
                gradePoints[subject.grade] * subject.credit;

            totalCredits += subject.credit;
        }
    });

    return totalCredits > 0
        ? totalPoints / totalCredits
        : 0;
}

// Calculate overall CGPA
function calculateCGPA() {
    let totalPoints = 0;
    let totalCredits = 0;

    semesters.forEach(semester => {
        semester.subjects.forEach(subject => {

            if (subject.grade !== "U" && subject.grade !== "RA") {
                totalPoints +=
                    gradePoints[subject.grade] * subject.credit;

                totalCredits += subject.credit;
            }

        });
    });

    return totalCredits > 0
        ? totalPoints / totalCredits
        : 0;
}

// Update main CGPA display
function updateCGPA() {
    const cgpa = calculateCGPA();

    document.getElementById("cgpa").textContent =
        cgpa.toFixed(2);

    document.getElementById("summary").textContent =
        cgpa > 0
        ? "Your cumulative academic performance"
        : "Add your subjects to calculate CGPA";

    document.getElementById("progressBar").style.width =
        (cgpa * 10) + "%";
}

// Display all semesters
function renderSemesters() {
    container.innerHTML = "";

    semesters.forEach(semester => {

        const card = document.createElement("div");
        card.className = "semester-card";

        card.innerHTML = `
            <div class="semester-top">
                <div>
                    <h3>Semester ${semester.id}</h3>
                    <p class="semester-gpa">
                        GPA: ${calculateSemesterGPA(semester).toFixed(2)}
                    </p>
                </div>

                <button class="delete-semester"
                    data-semester="${semester.id}">
                    Delete Semester
                </button>
            </div>

            <div class="form-grid">

                <div class="field">
                    <label>Subject Name</label>
                    <input type="text"
                        class="subject-name"
                        placeholder="Enter subject name">
                </div>

                <div class="field">
                    <label>Credits</label>
                    <input type="number"
                        class="subject-credit"
                        min="0.5"
                        max="10"
                        step="0.5"
                        placeholder="4">
                </div>

                <div class="field">
                    <label>Grade</label>
                    <select class="subject-grade">
                        <option value="O">O (10)</option>
                        <option value="A+">A+ (9)</option>
                        <option value="A">A (8)</option>
                        <option value="B+">B+ (7)</option>
                        <option value="B">B (6)</option>
                        <option value="C">C (5)</option>
                        <option value="U">U (0)</option>
                        <option value="RA">RA (0)</option>
                    </select>
                </div>

                <button class="add-subject">
                    + Add
                </button>

            </div>

            <div class="subject-list"></div>
        `;

        // Add subject
        card.querySelector(".add-subject")
            .addEventListener("click", () => {

                const name = card.querySelector(
                    ".subject-name"
                ).value.trim();

                const credit = Number(card.querySelector(
                    ".subject-credit"
                ).value);

                const grade = card.querySelector(
                    ".subject-grade"
                ).value;

                if (!name || !credit || credit <= 0) {
                    alert("Enter a subject name and valid credits.");
                    return;
                }

                semester.subjects.push({
                    name,
                    credit,
                    grade
                });

                saveData();
                renderSemesters();
            });

        // Delete semester
        card.querySelector(".delete-semester")
            .addEventListener("click", () => {

                semesters = semesters.filter(
                    s => s.id !== semester.id
                );

                saveData();
                renderSemesters();
            });

        // Display subjects
        const subjectList = card.querySelector(".subject-list");

        semester.subjects.forEach((subject, index) => {

            const row = document.createElement("div");
            row.className = "subject";

            const info = document.createElement("span");
            info.textContent =
                `${subject.name} | ${subject.credit} Credits | Grade: ${subject.grade}`;

            const status = document.createElement("small");
            status.textContent =
                subject.grade === "U" || subject.grade === "RA"
                ? "Not counted"
                : "Passed";

            const remove = document.createElement("button");
            remove.className = "delete-btn";
            remove.textContent = "Delete";

            remove.addEventListener("click", () => {
                semester.subjects.splice(index, 1);
                saveData();
                renderSemesters();
            });

            row.append(info, status, remove);
            subjectList.appendChild(row);
        });

        container.appendChild(card);
    });

    updateCGPA();
}

// Add semester
document.getElementById("addSemester")
    .addEventListener("click", () => {

        semesters.push({
            id: nextId++,
            subjects: []
        });

        saveData();
        renderSemesters();
    });

// Reset application
document.getElementById("resetBtn")
    .addEventListener("click", () => {

        if (confirm("Are you sure you want to delete all data?")) {
            semesters = [{ id: 1, subjects: [] }];
            nextId = 2;

            saveData();
            renderSemesters();
        }
    });

// Start application
renderSemesters();
