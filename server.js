const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const dataFile = path.join(__dirname, "members.json");

function readMembers() {
    try {
        return JSON.parse(fs.readFileSync(dataFile, "utf8"));
    } catch (error) {
        return [];
    }
}

function saveMembers(members) {
    fs.writeFileSync(dataFile, JSON.stringify(members, null, 2));
}

app.get("/api/members", (req, res) => {
    res.json(readMembers());
});

app.post("/api/members", (req, res) => {
    const { name, email, phone, address, membershipType } = req.body;

    if (!name || !email || !phone || !address || !membershipType) {
        return res.status(400).json({ message: "All fields are required." });
    }

    const members = readMembers();

    if (members.some(m => m.email.toLowerCase() === email.toLowerCase())) {
        return res.status(409).json({ message: "Email is already registered." });
    }

    const member = {
        id: "LIB" + String(Date.now()).slice(-6),
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        membershipType,
        registeredDate: new Date().toISOString().split("T")[0]
    };

    members.push(member);
    saveMembers(members);

    res.status(201).json({
        message: "Member registered successfully.",
        member
    });
});

app.put("/api/members/:id", (req, res) => {
    const members = readMembers();
    const index = members.findIndex(m => m.id === req.params.id);

    if (index === -1) {
        return res.status(404).json({ message: "Member not found." });
    }

    const { name, email, phone, address, membershipType } = req.body;

    if (!name || !email || !phone || !address || !membershipType) {
        return res.status(400).json({ message: "All fields are required." });
    }

    const duplicate = members.find(
        m => m.email.toLowerCase() === email.toLowerCase() && m.id !== req.params.id
    );

    if (duplicate) {
        return res.status(409).json({ message: "Email is already registered." });
    }

    members[index] = {
        ...members[index],
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        membershipType
    };

    saveMembers(members);
    res.json({ message: "Member updated successfully.", member: members[index] });
});

app.delete("/api/members/:id", (req, res) => {
    const members = readMembers();
    const updated = members.filter(m => m.id !== req.params.id);

    if (updated.length === members.length) {
        return res.status(404).json({ message: "Member not found." });
    }

    saveMembers(updated);
    res.json({ message: "Member deleted successfully." });
});

app.listen(PORT, () => {
    console.log(`Library Member Registration System running at http://localhost:${PORT}`);
});