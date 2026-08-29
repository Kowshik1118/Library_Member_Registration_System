const API = "/api/members";

let allMembers = [];

document.addEventListener("DOMContentLoaded", () => {
    loadMembers();

    document.getElementById("memberForm").addEventListener("submit", saveMember);
    document.getElementById("search").addEventListener("input", filterMembers);
});

async function loadMembers() {
    try {
        const response = await fetch(API);
        allMembers = await response.json();
        displayMembers(allMembers);
        updateDashboard();
    } catch (error) {
        showMessage("Unable to connect to server.", false);
    }
}

function displayMembers(members) {
    const table = document.getElementById("memberTable");

    if (members.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center;">No members registered.</td>
            </tr>
        `;
        return;
    }

    table.innerHTML = members.map(member => `
        <tr>
            <td>${escapeHTML(member.id)}</td>
            <td>${escapeHTML(member.name)}</td>
            <td>${escapeHTML(member.email)}</td>
            <td>${escapeHTML(member.phone)}</td>
            <td>${escapeHTML(member.membershipType)}</td>
            <td>${escapeHTML(member.registeredDate)}</td>
            <td>
                <button class="action-btn edit" onclick="editMember('${member.id}')">Edit</button>
                <button class="action-btn delete" onclick="deleteMember('${member.id}')">Delete</button>
            </td>
        </tr>
    `).join("");
}

async function saveMember(event) {
    event.preventDefault();

    const id = document.getElementById("memberId").value;

    const member = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        phone: document.getElementById("phone").value,
        address: document.getElementById("address").value,
        membershipType: document.getElementById("membershipType").value
    };

    try {
        const response = await fetch(id ? `${API}/${id}` : API, {
            method: id ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(member)
        });

        const data = await response.json();

        if (!response.ok) {
            showMessage(data.message || "Something went wrong.", false);
            return;
        }

        showMessage(data.message, true);
        resetForm();
        loadMembers();
    } catch (error) {
        showMessage("Unable to connect to server.", false);
    }
}

function editMember(id) {
    const member = allMembers.find(m => m.id === id);

    if (!member) return;

    document.getElementById("memberId").value = member.id;
    document.getElementById("name").value = member.name;
    document.getElementById("email").value = member.email;
    document.getElementById("phone").value = member.phone;
    document.getElementById("address").value = member.address;
    document.getElementById("membershipType").value = member.membershipType;

    document.getElementById("formTitle").textContent = "Update Member";
    document.getElementById("submitBtn").textContent = "Update Member";
    document.getElementById("cancelBtn").style.display = "inline-block";

    document.getElementById("register").scrollIntoView();
}

async function deleteMember(id) {
    const member = allMembers.find(m => m.id === id);

    if (!member) return;

    if (!confirm(`Delete member ${member.name}?`)) return;

    try {
        const response = await fetch(`${API}/${id}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        alert(data.message);
        loadMembers();
    } catch (error) {
        alert("Unable to connect to server.");
    }
}

function cancelEdit() {
    resetForm();
}

function resetForm() {
    document.getElementById("memberForm").reset();
    document.getElementById("memberId").value = "";
    document.getElementById("formTitle").textContent = "Register New Member";
    document.getElementById("submitBtn").textContent = "Register Member";
    document.getElementById("cancelBtn").style.display = "none";
}

function filterMembers() {
    const search = document.getElementById("search").value.toLowerCase();

    const filtered = allMembers.filter(member =>
        member.id.toLowerCase().includes(search) ||
        member.name.toLowerCase().includes(search) ||
        member.email.toLowerCase().includes(search) ||
        member.phone.toLowerCase().includes(search)
    );

    displayMembers(filtered);
}

function updateDashboard() {
    document.getElementById("totalMembers").textContent = allMembers.length;
    document.getElementById("studentMembers").textContent =
        allMembers.filter(m => m.membershipType === "Student").length;
    document.getElementById("facultyMembers").textContent =
        allMembers.filter(m => m.membershipType === "Faculty").length;
}

function showMessage(message, success) {
    const element = document.getElementById("message");
    element.textContent = message;
    element.style.color = success ? "green" : "red";

    setTimeout(() => {
        element.textContent = "";
    }, 3000);
}

function escapeHTML(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}