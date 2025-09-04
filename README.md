# Job Search MVP

A modern job search platform built with Node.js and SQLite that allows users to upload their CV, set preferences, and get matched with relevant job opportunities.

## Features

- 📄 **CV Upload**: Support for PDF, DOC, and DOCX files
- 🎯 **Job Preferences**: Set preferred role, location, and salary range
- 🔍 **Smart Matching**: Find jobs based on user preferences
- 💼 **Job Listings**: View detailed job information including:
  - Job title and company
  - Location
  - Job description
  - Salary range (when available)
  - Job type
- 📱 **Responsive Design**: Works on desktop and mobile devices
- ⚡ **Fast Performance**: Lightweight and efficient

## Technology Stack

- **Backend**: Node.js with Express
- **Database**: SQLite3
- **File Upload**: Multer
- **Frontend**: Vanilla HTML, CSS, JavaScript
- **UI**: Modern responsive design with Font Awesome icons

## Installation

1. **Clone or create the project directory**:
   ```bash
   mkdir job-search-mvp
   cd job-search-mvp
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the server**:
   ```bash
   npm start
   ```

4. **For development with auto-restart**:
   ```bash
   npm run dev
   ```

5. **Open your browser and visit**:
   ```
   http://localhost:3000
   ```

## Project Structure

```
job-search-mvp/
├── server.js              # Main Express server
├── package.json           # Dependencies and scripts
├── job_search.db          # SQLite database (auto-created)
├── uploads/               # CV files storage (auto-created)
├── public/
│   ├── index.html         # Main HTML page
│   ├── styles.css         # CSS styles
│   └── script.js          # Frontend JavaScript
└── README.md              # This file
```

## API Endpoints

### POST /api/upload-cv
Upload CV and save user preferences.

**Request**: Multipart form data
- `cv`: File (PDF, DOC, DOCX)
- `preferredRole`: String
- `preferredLocation`: String
- `minSalary`: Number
- `maxSalary`: Number

**Response**:
```json
{
  "success": true,
  "userId": 1,
  "message": "CV uploaded and preferences saved successfully"
}
```

### GET /api/jobs/:userId
Get matching jobs for a specific user.

**Response**:
```json
{
  "user": {
    "preferredRole": "Software Engineer",
    "preferredLocation": "San Francisco",
    "salaryRange": "$100,000 - $150,000"
  },
  "jobs": [
    {
      "id": 1,
      "title": "Senior Software Engineer",
      "company": "Tech Corp",
      "location": "San Francisco, CA",
      "description": "Job description...",
      "min_salary": 120000,
      "max_salary": 180000,
      "job_type": "Full-time"
    }
  ]
}
```

### GET /api/jobs
Get all available jobs (for testing).

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cv_filename TEXT,
    preferred_role TEXT,
    preferred_location TEXT,
    min_salary INTEGER,
    max_salary INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Jobs Table
```sql
CREATE TABLE jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT NOT NULL,
    description TEXT NOT NULL,
    min_salary INTEGER,
    max_salary INTEGER,
    job_type TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Sample Data

The application comes pre-loaded with sample job postings including:
- Senior Software Engineer at Tech Corp
- Frontend Developer at Digital Agency
- Data Scientist at Analytics Inc
- DevOps Engineer at Cloud Solutions
- Product Manager at Startup Hub
- UX Designer at Design Studio
- Backend Developer at Enterprise Solutions
- Marketing Manager at Growth Co

## Matching Algorithm

Jobs are matched based on:
1. **Role**: Partial text matching in job title and description
2. **Location**: Partial text matching in job location
3. **Salary**: Jobs where maximum salary >= user's minimum salary

## File Upload Security

- File type validation (PDF, DOC, DOCX only)
- File size limit (10MB)
- Secure file storage in uploads directory
- Unique filename generation to prevent conflicts

## Error Handling

- Form validation on frontend and backend
- File upload error handling
- Database error handling
- User-friendly error messages
- Graceful degradation

## Future Enhancements

- [ ] User authentication and profiles
- [ ] Advanced search filters
- [ ] Job application tracking
- [ ] Email notifications for new matches
- [ ] CV parsing for automatic skill extraction
- [ ] Employer dashboard for posting jobs
- [ ] Job bookmarking and favorites
- [ ] Advanced matching algorithms using ML

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this project for learning or commercial purposes. 