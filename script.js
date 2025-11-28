document.addEventListener("DOMContentLoaded", () => {

console.log("script.js loaded");

let allCourses = [];
let filteredCourses = [];

class Course {  //singular instance of a class course, storing the items in a singualr course
    constructor(data) {
        this.id = data.id ?? "Unknown";  //all the items involved in a course is set, or if missing with a default value 
        this.title = data.title ?? "Untitled";
        this.department = data.department ?? "N/A";
        this.level = data.level ?? "N/A";
        this.credits = data.credits ?? "N/A";
        this.instructor = data.instructor ?? "Unknown";
        this.description = data.description ?? "No description";
        this.semester = data.semester ?? "N/A";
    }

    getHTML() {   //gets the information used for the HTML display
        return ` 
            <h2>${this.title}</h2>
            <p><b>ID:</b> ${this.id}</p>
            <p><b>Department:</b> ${this.department}</p>
            <p><b>Level:</b> ${this.level}</p>
            <p><b>Credits:</b> ${this.credits}</p>
            <p><b>Instructor:</b> ${this.instructor}</p>
            <p><b>Semester:</b> ${this.semester}</p>
            <p><b>Description:</b> ${this.description}</p>
        `;
    }
}


function showError(msg) {  //error message when the JSON is invalid or when it fails to load
    document.getElementById("errorBox").textContent = msg;
}

document.getElementById("fileInput").addEventListener("change", function () { //input of the JSON file is read and run
    const file = this.files[0]; //takes file uploaded
    if (!file) return;  //returns nothing if no file exists

    const reader = new FileReader(); //reader used to read file

    reader.onload = function (e) {         //runs after the file is finished reading
        try {
            const data = JSON.parse(e.target.result);  //translates the file into javascript objects
            loadCourses(data);                //uploads the data to website
            showError("");                   //clears any previous error message           
        } catch {
            showError("Invalid JSON file format.");  //catches invalid inputs
        }
    };

    reader.readAsText(file); //starts the reading of the file as text then onload objects after reading
});

function loadCourses(data) {
    allCourses = data.map(item => new Course(item)); //creates the course class instances
    filteredCourses = [...allCourses]; //filtered list used for when list is filtered

    generateFilterOptions(); //builds dropdown of filter based on options
    renderCourseList(); //show course list
}

function setOptions(id, values) {  //fills a dropdown with a list of values
    let select = document.getElementById(id);
    select.innerHTML = `<option value="">Any</option>`;
    values.forEach(v => {
        select.innerHTML += `<option value="${v}">${v}</option>`;
    });
}

function generateFilterOptions() { //creates dropdown menu for each filter by going through and finding the elements
    setOptions("departmentFilter", [...new Set(allCourses.map(c => c.department))]); //new set of whichever item desired, to remove dupliate filter options
    setOptions("levelFilter", [...new Set(allCourses.map(c => c.level))]);
    setOptions("creditsFilter", [...new Set(allCourses.map(c => c.credits))]);
    setOptions("instructorFilter", [...new Set(allCourses.map(c => c.instructor))]);
    setOptions("semesterFilter", [...new Set(allCourses.map(c => c.semester))]);
}

function applyFilters() {  //reads the value from the selected element
    let dep = document.getElementById("departmentFilter").value;
    let lvl = document.getElementById("levelFilter").value;
    let cred = document.getElementById("creditsFilter").value;
    let inst = document.getElementById("instructorFilter").value;
    let sem = document.getElementById("semesterFilter").value;

    filteredCourses = allCourses.filter(c => //checks if the course's field matches the selected value, otherwise "" doesn't apply the filter for updated option(s)
        (dep === "" || c.department === dep) &&
        (lvl === "" || c.level == lvl) &&
        (cred === "" || c.credits == cred) &&
        (inst === "" || c.instructor === inst) &&
        (sem === "" || c.semester === sem)
    );

    applySorting();
    renderCourseList();
}

["departmentFilter", "levelFilter", "creditsFilter","instructorFilter", "semesterFilter"].forEach(id => { //list of filter dropdown ids
    document.getElementById(id).addEventListener("change", applyFilters); //changes/updates everytime the filters are changed
});


function normalizeSemester(s) {
    if (!s) return 0;
    const [season, year] = s.split(" "); //splits the season and year
    const index = { Winter: 1, Spring: 2, Summer: 3, Fall: 4 }[season] || 0; //sets the season to a number to be compared
    return Number(year) * 10 + index;  //returns a number representing the semester to be used to order it
}


function applySorting() {
    const sort = document.getElementById("sortSelect").value;

    if (sort === "title-asc") {
        filteredCourses.sort((a, b) => a.title.localeCompare(b.title)); //sorts the title from a to z
    }

    else if (sort === "title-desc") {
        filteredCourses.sort((a, b) => b.title.localeCompare(a.title)); //sorts by z to a
    }

    else if (sort === "id-asc") {
        filteredCourses.sort((a, b) => a.id.localeCompare(b.id)); //sorts id a to z
    }

    else if (sort === "id-desc") {
        filteredCourses.sort((a, b) => b.id.localeCompare(a.id)); //sorts id z to a
    }

    else if (sort === "semester-earliest") {
        filteredCourses.sort((a, b) =>
            normalizeSemester(a.semester) - normalizeSemester(b.semester) //sorts semester smallest to largest since they're numbers
        );
    }

    else if (sort === "semester-latest") {
        filteredCourses.sort((a, b) =>
            normalizeSemester(b.semester) - normalizeSemester(a.semester)  //sorts semester greatest to smallest
        );
    }
}

document.getElementById("sortSelect").addEventListener("change", () => {  //applys the sorting and rendering for each update in the field
    applySorting();
    renderCourseList();
});


function renderCourseList() {            //shows the information properly on the website
    const box = document.getElementById("courseList");
    box.innerHTML = "";

    filteredCourses.forEach(course => {
        let div = document.createElement("div");
        div.className = "course-item";
        div.textContent = `${course.title} (${course.id})`;

        div.addEventListener("click", () => {
            document.getElementById("courseDetails").innerHTML = course.getHTML();
        });

        box.appendChild(div);
    });
}

});
