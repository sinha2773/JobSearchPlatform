const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ 
    storage: storage,
    fileFilter: function (req, file, cb) {
        // Accept PDF, DOC, DOCX files
        const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only PDF, DOC, and DOCX files are allowed'));
        }
    }
});

// Initialize SQLite database
const db = new sqlite3.Database('./job_search.db');

// Create tables
db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cv_filename TEXT,
        preferred_role TEXT,
        preferred_location TEXT,
        min_salary INTEGER,
        max_salary INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Jobs table with sample data
    db.run(`CREATE TABLE IF NOT EXISTS jobs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        location TEXT NOT NULL,
        description TEXT NOT NULL,
        min_salary INTEGER,
        max_salary INTEGER,
        job_type TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Insert sample jobs
    const sampleJobs = [
        {
            title: 'Senior Software Engineer',
            company: 'Tech Corp',
            location: 'San Francisco, CA',
            description: 'We are looking for a senior software engineer with 5+ years of experience in full-stack development. Experience with React, Node.js, and cloud platforms required.',
            min_salary: 120000,
            max_salary: 180000,
            job_type: 'Full-time'
        },
        {
            title: 'Frontend Developer',
            company: 'Digital Agency',
            location: 'New York, NY',
            description: 'Join our creative team as a frontend developer. Must have experience with modern JavaScript frameworks, CSS3, and responsive design.',
            min_salary: 80000,
            max_salary: 120000,
            job_type: 'Full-time'
        },
        {
            title: 'Data Scientist',
            company: 'Analytics Inc',
            location: 'Boston, MA',
            description: 'Seeking a data scientist with expertise in machine learning, Python, and statistical analysis. PhD in related field preferred.',
            min_salary: 100000,
            max_salary: 150000,
            job_type: 'Full-time'
        },
        {
            title: 'DevOps Engineer',
            company: 'Cloud Solutions',
            location: 'Seattle, WA',
            description: 'DevOps engineer needed for infrastructure automation. Experience with AWS, Docker, Kubernetes, and CI/CD pipelines required.',
            min_salary: 110000,
            max_salary: 160000,
            job_type: 'Full-time'
        },
        {
            title: 'Product Manager',
            company: 'Startup Hub',
            location: 'Austin, TX',
            description: 'Product manager to lead our mobile app development. Experience in agile methodologies and user research essential.',
            min_salary: 90000,
            max_salary: 140000,
            job_type: 'Full-time'
        },
        {
            title: 'UX Designer',
            company: 'Design Studio',
            location: 'Los Angeles, CA',
            description: 'Creative UX designer needed for web and mobile applications. Portfolio showcasing user-centered design process required.',
            min_salary: 75000,
            max_salary: 115000,
            job_type: 'Full-time'
        },
        {
            title: 'Backend Developer',
            company: 'Enterprise Solutions',
            location: 'Chicago, IL',
            description: 'Backend developer specializing in API development and microservices. Experience with Java, Spring Boot, and databases required.',
            min_salary: 95000,
            max_salary: 135000,
            job_type: 'Full-time'
        },
        {
            title: 'Marketing Manager',
            company: 'Growth Co',
            location: 'Miami, FL',
            description: 'Digital marketing manager to lead our online campaigns. Experience with SEO, SEM, and social media marketing required.',
            min_salary: 70000,
            max_salary: 100000,
            job_type: 'Full-time'
        }
    ];

    // Check if jobs table is empty before inserting sample data
    db.get("SELECT COUNT(*) as count FROM jobs", (err, row) => {
        if (err) {
            console.error(err);
        } else if (row.count === 0) {
            const stmt = db.prepare(`INSERT INTO jobs (title, company, location, description, min_salary, max_salary, job_type) 
                                    VALUES (?, ?, ?, ?, ?, ?, ?)`);
            
            sampleJobs.forEach(job => {
                stmt.run(job.title, job.company, job.location, job.description, job.min_salary, job.max_salary, job.job_type);
            });
            
            stmt.finalize();
            console.log('Sample jobs inserted successfully');
        }
    });
});

// Routes

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Upload CV and save preferences
app.post('/api/upload-cv', upload.single('cv'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No CV file uploaded' });
    }

    const { preferredRole, preferredLocation, minSalary, maxSalary } = req.body;

    if (!preferredRole || !preferredLocation || !minSalary || !maxSalary) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const stmt = db.prepare(`INSERT INTO users (cv_filename, preferred_role, preferred_location, min_salary, max_salary) 
                            VALUES (?, ?, ?, ?, ?)`);
    
    stmt.run(req.file.filename, preferredRole, preferredLocation, parseInt(minSalary), parseInt(maxSalary), function(err) {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        res.json({ 
            success: true, 
            userId: this.lastID,
            message: 'CV uploaded and preferences saved successfully' 
        });
    });
    
    stmt.finalize();
});

// Get matching jobs
app.get('/api/jobs/:userId', (req, res) => {
    const userId = req.params.userId;

    // Get user preferences
    db.get("SELECT * FROM users WHERE id = ?", [userId], (err, user) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Database error' });
        }

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Find matching jobs based on preferences
        let query = `SELECT * FROM jobs WHERE 1=1`;
        let params = [];

        // Match by role (partial match)
        if (user.preferred_role) {
            query += ` AND (title LIKE ? OR description LIKE ?)`;
            const rolePattern = `%${user.preferred_role}%`;
            params.push(rolePattern, rolePattern);
        }

        // Match by location (partial match)
        if (user.preferred_location) {
            query += ` AND location LIKE ?`;
            params.push(`%${user.preferred_location}%`);
        }

        // Match by salary range (jobs where max_salary >= user's min_salary)
        if (user.min_salary) {
            query += ` AND (max_salary >= ? OR max_salary IS NULL)`;
            params.push(user.min_salary);
        }

        query += ` ORDER BY created_at DESC`;

        db.all(query, params, (err, jobs) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Database error' });
            }

            res.json({
                user: {
                    preferredRole: user.preferred_role,
                    preferredLocation: user.preferred_location,
                    salaryRange: `$${user.min_salary?.toLocaleString()} - $${user.max_salary?.toLocaleString()}`
                },
                jobs: jobs
            });
        });
    });
});

// Get all jobs (for testing)
app.get('/api/jobs', (req, res) => {
    db.all("SELECT * FROM jobs ORDER BY created_at DESC", (err, jobs) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(jobs);
    });
});

// Error handling middleware
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File too large' });
        }
    }
    
    if (error.message === 'Only PDF, DOC, and DOCX files are allowed') {
        return res.status(400).json({ error: error.message });
    }
    
    res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down gracefully...');
    db.close((err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('Database connection closed.');
        process.exit(0);
    });
}); 