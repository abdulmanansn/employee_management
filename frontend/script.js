
const API_URL = "/api/employees";

const form = document.getElementById("employeeForm");
const table = document.getElementById("employeeTable");
const searchInput = document.getElementById("searchInput");
const message = document.getElementById("message");

let employees = [];

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
    }

    return data;
}

async function loadEmployees() {
    try {
        employees = await apiRequest(API_URL);
        displayEmployees(employees);
        updateStats();
    } catch (error) {
        showMessage(error.message, true);
    }
}

function displayEmployees(data) {
    table.innerHTML = "";

    if (data.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="7">No employees found</td>
            </tr>
        `;
        return;
    }

    data.forEach(employee => {
        const row = document.createElement("tr");

        const values = [
            employee.id,
            employee.name,
            employee.email,
            employee.department,
            employee.position,
            Number(employee.salary).toFixed(2)
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actions = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.addEventListener("click", () => editEmployee(employee.id));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteEmployee(employee.id));

        actions.append(editButton, deleteButton);
        row.appendChild(actions);
        table.appendChild(row);
    });
}

function updateStats() {
    document.getElementById("totalEmployees").textContent =
        employees.length;

    const departments = new Set(
        employees.map(employee => employee.department)
    );

    document.getElementById("totalDepartments").textContent =
        departments.size;
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const id = document.getElementById("employeeId").value;

    const employee = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        department: document.getElementById("department").value.trim(),
        position: document.getElementById("position").value.trim(),
        salary: Number(document.getElementById("salary").value)
    };

    try {
        if (id) {
            await apiRequest(`${API_URL}/${id}`, {
                method: "PUT",
                body: JSON.stringify(employee)
            });

            showMessage("Employee updated successfully");
        } else {
            await apiRequest(API_URL, {
                method: "POST",
                body: JSON.stringify(employee)
            });

            showMessage("Employee added successfully");
        }

        resetForm();
        await loadEmployees();

    } catch (error) {
        showMessage(error.message, true);
    }
});

function editEmployee(id) {
    const employee = employees.find(item => item.id === id);

    if (!employee) return;

    document.getElementById("employeeId").value = employee.id;
    document.getElementById("name").value = employee.name;
    document.getElementById("email").value = employee.email;
    document.getElementById("department").value = employee.department;
    document.getElementById("position").value = employee.position;
    document.getElementById("salary").value = employee.salary;

    document.getElementById("formTitle").textContent = "Edit Employee";
    document.getElementById("submitBtn").textContent = "Update Employee";
    document.getElementById("cancelBtn").hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteEmployee(id) {
    if (!confirm("Are you sure you want to delete this employee?")) {
        return;
    }

    try {
        await apiRequest(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        showMessage("Employee deleted successfully");
        await loadEmployees();

    } catch (error) {
        showMessage(error.message, true);
    }
}

searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase();

    const filtered = employees.filter(employee =>
        [
            employee.name,
            employee.email,
            employee.department,
            employee.position
        ].some(value => value.toLowerCase().includes(query))
    );

    displayEmployees(filtered);
});

function resetForm() {
    form.reset();

    document.getElementById("employeeId").value = "";
    document.getElementById("formTitle").textContent =
        "Add New Employee";
    document.getElementById("submitBtn").textContent =
        "Add Employee";
    document.getElementById("cancelBtn").hidden = true;
}

document.getElementById("cancelBtn").addEventListener(
    "click", resetForm
);

function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? "#dc2626" : "#16a34a";
}

loadEmployees();
