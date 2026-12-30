
const gradePoints = {
    O: 10,
    "A+": 9,
    A: 8,
    "B+": 7,
    B: 6,
    C: 5,
    U: 0,
    RA: 0
};

// Load saved data
function loadData() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("annaCGPA")
        );

        if (
            Array.isArray(saved) &&
            saved.every(s =>
                Number.isInteger(s.id) &&
                Array.isArray(s.subjects) &&
                s.subjects.every(sub =>
                    typeof sub.name === "string" &&
                    Number.isFinite(sub.credit) &&
                    Object.hasOwn(gradePoints, sub.grade)
                )
            )
        ) {
            return saved;
        }
    } catch (error) {
        console.error("Could not load saved data:", error);
    }

    return [{ id: 1, subjects: [] }];
}

let semesters = loadData();

let nextId = Math.max(
    0,
    ...semesters.map(s => s.id)
) + 1;

const container = document.getElementById(
    "semesterContainer"
);


// Save data
function saveData() {
    localStorage.setItem(
        "annaCGPA",
        JSON.stringify(semesters)
    );
}


// Check if subject is passed
function isPassed(subject) {
    return subject.grade !== "U" &&
           subject.grade !== "RA";
}


// Calculate semester GPA
function calculateSemesterGPA(semester) {

    let totalPoints = 0;
    let totalCredits = 0;

    semester.subjects.forEach(subject => {

        if (isPassed(subject)) {

            totalPoints +=
                gradePoints[subject.grade] *
                subject.credit;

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

            if (isPassed(subject)) {

                totalPoints +=
                    gradePoints[subject.grade] *
                    subject.credit;

                totalCredits += subject.credit;
            }

        });

    });

    return totalCredits > 0
        ? totalPoints / totalCredits
        : 0;
}


// Update overall CGPA
function updateCGPA() {

    const cgpa = calculateCGPA();

    const totalSubjects = semesters.reduce(
        (total, semester) =>
            total + semester.subjects.length,
        0
    );

    document.getElementById("cgpa").textContent =
        cgpa.toFixed(2);

    document.getElementById("summary").textContent =
        totalSubjects > 0
        ? `${totalSubjects} subjects entered | Academic performance`
        : "Enter your semester details to begin";

    document.getElementById("progressBar").style.width =
        (cgpa * 10) + "%";
}


// Create text safely
function createElement(tag, className, content) {

    const element = document.createElement(tag);

    element.className = className;
    element.textContent = content;

    return element;
}


// Display all semesters
function renderSemesters() {

    container.innerHTML = "";

    semesters.forEach(semester => {

        const card = document.createElement("div");

        card.className = "semester-card";


        // Semester heading
        const top = document.createElement("div");
        top.className = "semester-top";

        const details = document.createElement("div");

        const heading = createElement(
            "h3",
            "",
            `Semester ${semester.id}`
        );

        const gpa = createElement(
            "p",
            "semester-gpa",
            `GPA: ${calculateSemesterGPA(semester).toFixed(2)}`
        );

        details.append(heading, gpa);


        // Delete semester button
        const deleteSemester = createElement(
            "button",
            "delete-semester",
            "Delete Semester"
        );

        deleteSemester.addEventListener("click", () => {

            if (!confirm(
                `Delete Semester ${semester.id}?`
            )) return;

            semesters = semesters.filter(
                s => s.id !== semester.id
            );

            saveData();
            renderSemesters();

        });

        top.append(details, deleteSemester);


        // Form
        const form = document.createElement("div");
        form.className = "form-grid";


        // Subject name
        const nameField = document.createElement("div");
        nameField.className = "field";

        const nameLabel = createElement(
            "label", "", "Subject Name"
        );

        const nameInput = document.createElement("input");

        nameInput.type = "text";
        nameInput.className = "subject-name";
        nameInput.placeholder = "Enter subject name";
        nameInput.maxLength = 80;

        nameField.append(nameLabel, nameInput);


        // Credits
        const creditField = document.createElement("div");
        creditField.className = "field";

        const creditLabel = createElement(
            "label", "", "Credits"
        );

        const creditInput = document.createElement("input");

        creditInput.type = "number";
        creditInput.className = "subject-credit";
        creditInput.placeholder = "4";
        creditInput.min = "0.5";
        creditInput.max = "10";
        creditInput.step = "0.5";

        creditField.append(creditLabel, creditInput);


        // Grade
        const gradeField = document.createElement("div");
        gradeField.className = "field";

        const gradeLabel = createElement(
            "label", "", "Grade"
        );

        const gradeSelect = document.createElement("select");
        gradeSelect.className = "subject-grade";

        Object.entries(gradePoints).forEach(
            ([grade, point]) => {

                const option = document.createElement("option");

                option.value = grade;
                option.textContent = `${grade} (${point})`;

                gradeSelect.appendChild(option);

            }
        );

        gradeField.append(gradeLabel, gradeSelect);


        // Add subject button
        const addSubject = createElement(
            "button",
            "add-subject",
            "+ Add Subject"
        );

        addSubject.addEventListener("click", () => {

            const name = nameInput.value.trim();

            const credit = Number(creditInput.value);

            const grade = gradeSelect.value;

            if (!name) {
                alert("Please enter subject name!");
                nameInput.focus();
                return;
            }

            if (
                !Number.isFinite(credit) ||
                credit < 0.5 ||
                credit > 10 ||
                !Number.isInteger(credit * 2)
            ) {
                alert("Enter valid credits (0.5 to 10, in 0.5 increments)!");
                creditInput.focus();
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


        form.append(
            nameField,
            creditField,
            gradeField,
            addSubject
        );


        // Subject list
        const subjectList = document.createElement("div");
        subjectList.className = "subject-list";


        semester.subjects.forEach((subject, index) => {

            const row = document.createElement("div");
            row.className = "subject";

            const info = createElement(
                "span",
                "subject-info",
                `${subject.name} | ${subject.credit} Credits | Grade: ${subject.grade}`
            );

            const status = createElement(
                "small",
                "subject-status",
                isPassed(subject) ? "Passed" : "Not counted"
            );

            const remove = createElement(
                "button",
                "delete-btn",
                "Delete"
            );

            remove.addEventListener("click", () => {

                semester.subjects.splice(index, 1);

                saveData();
                renderSemesters();

            });

            row.append(info, status, remove);

            subjectList.appendChild(row);

        });


        card.append(top, form, subjectList);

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


// Reset all data
document.getElementById("resetBtn")
    .addEventListener("click", () => {

        if (confirm(
            "Are you sure you want to delete all semester records?"
        )) {

            semesters = [
                {
                    id: 1,
                    subjects: []
                }
            ];

            nextId = 2;

            saveData();
            renderSemesters();

        }

    });


// Start application
renderSemesters();
