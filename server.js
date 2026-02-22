const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

const User = require('./models/User');
const Task = require('./models/Task');

const app = express();

app.set('view engine', 'ejs');
app.set('views', './views'); 

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/todo_db')
    .then(() => console.log("✅ Kết nối MongoDB thành công!"))
    .catch(err => console.error("❌ Lỗi kết nối:", err));

app.get('/', async (req, res) => {
    try {
        const allTasks = await Task.find().populate('userId');
        res.render('index', { tasks: allTasks }); 
    } catch (err) {
        res.status(500).send("Lỗi server: " + err.message);
    }
});

app.post('/tasks/add-web', async (req, res) => {
    try {
        const { title } = req.body;
        const newTask = new Task({ title, isDone: false });
        await newTask.save();
        res.redirect('/');
    } catch (err) {
        res.status(400).send("Lỗi khi thêm task");
    }
});

app.get('/tasks/delete/:id', async (req, res) => {
    try {
        await Task.findByIdAndDelete(req.params.id);
        res.redirect('/');
    } catch (err) {
        res.status(500).send("Lỗi khi xóa task");
    }
});

app.get('/tasks/toggle/:id', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        task.isDone = !task.isDone;
        task.completedAt = task.isDone ? new Date() : null; 
        await task.save();
        res.redirect('/');
    } catch (err) {
        res.status(500).send("Lỗi cập nhật trạng thái");
    }
});

app.get('/tasks/all', async (req, res) => {
    try {
        const tasks = await Task.find().populate('userId', 'username fullName');
        res.json(tasks); 
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/register', async (req, res) => {
    try {
        const { username, password, fullName } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const newUser = new User({
            username,
            password: hashedPassword,
            fullName
        });
        await newUser.save();
        res.status(201).json({ message: "Đăng ký thành công!" });
    } catch (err) {
        res.status(400).json({ error: "Username đã tồn tại hoặc lỗi dữ liệu" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server đang chạy tại: http://localhost:${PORT}`);
});