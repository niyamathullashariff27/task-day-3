const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Path to students.json file
const studentsFilePath = path.join(__dirname, 'students.json');

// Helper function to read students from file
const readStudents = () => {
  try {
    const data = fs.readFileSync(studentsFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading students file:', error);
    return [];
  }
};

// Helper function to write students to file
const writeStudents = (students) => {
  try {
    fs.writeFileSync(studentsFilePath, JSON.stringify(students, null, 2), 'utf8');
  } catch (error) {
    console.error('Error writing students file:', error);
  }
};

// Helper function to get the next student ID
const getNextId = (students) => {
  if (students.length === 0) return 1;
  return Math.max(...students.map(s => s.id)) + 1;
};

// Routes

// GET - Retrieve all students
app.get('/api/students', (req, res) => {
  const students = readStudents();
  res.status(200).json({
    success: true,
    message: 'Students retrieved successfully',
    data: students
  });
});

// GET - Retrieve a specific student by ID
app.get('/api/students/:id', (req, res) => {
  const students = readStudents();
  const student = students.find(s => s.id === parseInt(req.params.id));

  if (!student) {
    return res.status(404).json({
      success: false,
      message: 'Student not found'
    });
  }

  res.status(200).json({
    success: true,
    message: 'Student retrieved successfully',
    data: student
  });
});

// POST - Create a new student
app.post('/api/students', (req, res) => {
  const { name, email, age, course, enrollmentDate } = req.body;

  // Validation
  if (!name || !email || !age || !course) {
    return res.status(400).json({
      success: false,
      message: 'Please provide all required fields: name, email, age, course'
    });
  }

  const students = readStudents();
  const newStudent = {
    id: getNextId(students),
    name,
    email,
    age,
    course,
    enrollmentDate: enrollmentDate || new Date().toISOString().split('T')[0]
  };

  students.push(newStudent);
  writeStudents(students);

  res.status(201).json({
    success: true,
    message: 'Student created successfully',
    data: newStudent
  });
});

// PUT - Update a student
app.put('/api/students/:id', (req, res) => {
  const { name, email, age, course, enrollmentDate } = req.body;
  const students = readStudents();
  const student = students.find(s => s.id === parseInt(req.params.id));

  if (!student) {
    return res.status(404).json({
      success: false,
      message: 'Student not found'
    });
  }

  // Update fields if provided
  if (name) student.name = name;
  if (email) student.email = email;
  if (age) student.age = age;
  if (course) student.course = course;
  if (enrollmentDate) student.enrollmentDate = enrollmentDate;

  writeStudents(students);

  res.status(200).json({
    success: true,
    message: 'Student updated successfully',
    data: student
  });
});

// DELETE - Remove a student
app.delete('/api/students/:id', (req, res) => {
  const students = readStudents();
  const index = students.findIndex(s => s.id === parseInt(req.params.id));

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: 'Student not found'
    });
  }

  const deletedStudent = students.splice(index, 1);
  writeStudents(students);

  res.status(200).json({
    success: true,
    message: 'Student deleted successfully',
    data: deletedStudent[0]
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`
  Available endpoints:
  - GET    /api/students           (Get all students)
  - GET    /api/students/:id       (Get specific student)
  - POST   /api/students           (Create new student)
  - PUT    /api/students/:id       (Update student)
  - DELETE /api/students/:id       (Delete student)
  - GET    /api/health             (Health check)
  `);
});
