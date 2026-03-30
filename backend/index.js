const express = require('express');
const mongoose = require('mongoose');
const cors= require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.log('MongoDB connection error:', err));

// Employee Schema
const employeeSchema = new mongoose.Schema({
    employeeId: { type: String, unique: true, required: true },
    fullName: { type: String, required: true },
    email: { type: String, unique: true, required: true, lowercase: true },
    phoneNumber: { type: String, required: true },
    department: { type: String, enum: ['HR', 'IT', 'Finance', 'Marketing', 'Operations'], required: true },
    designation: { type: String, required: true },
    salary: { type: Number, required: true, min: 0 },
    dateOfJoining: { type: Date, required: true },
    employmentType: { type: String, enum: ['Full-time', 'Part-time', 'Contract'], required: true },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    createdAt: { type: Date, default: Date.now }
});

const Employee = mongoose.model('Employee', employeeSchema);

// POST - Create Employee
app.post('/employees', async (req, res) => {
    try {
        const { fullName, email, phoneNumber, department, designation, salary, dateOfJoining, employmentType } = req.body;
        const employeeId = `EMP${Date.now()}`;

        const employee = new Employee({
            employeeId,
            fullName,
            email,
            phoneNumber,
            department,
            designation,
            salary,
            dateOfJoining,
            employmentType
        });

        await employee.save();
        res.status(201).json({ message: 'Employee created successfully', employee });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// GET - All Employees
app.get('/employees', async (req, res) => {
    try {
        const employees = await Employee.find();
        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET - Employee by ID

// PUT - Update Employee
app.put('/employees/:id', async (req, res) => {
    try {
        const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!employee) return res.status(404).json({ error: 'Employee not found' });
        res.status(200).json({ message: 'Employee updated successfully', employee });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// DELETE - Employee
app.delete('/employees/:id', async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(req.params.id);
        if (!employee) return res.status(404).json({ error: 'Employee not found' });
        res.status(200).json({ message: 'Employee deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET - Search Employee by Name or Department
app.get('/employees/search', async (req, res) => {
    try {
        const { name, department } = req.query;
        const query = {};
        if (name) query.fullName = { $regex: name, $options: 'i' };
        if (department) query.department = department;
        
        const employees = await Employee.find(query);
        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
app.get('/employees/:id', async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);
        if (!employee) return res.status(404).json({ error: 'Employee not found' });
        res.status(200).json(employee);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`));