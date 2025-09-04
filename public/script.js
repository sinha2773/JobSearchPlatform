document.addEventListener('DOMContentLoaded', function() {
    const cvForm = document.getElementById('cv-form');
    const uploadStatus = document.getElementById('upload-status');
    const loading = document.getElementById('loading');
    const uploadSection = document.getElementById('upload-section');
    const preferencesSection = document.getElementById('preferences-section');
    const jobsSection = document.getElementById('jobs-section');
    const userPreferences = document.getElementById('user-preferences');
    const jobsContainer = document.getElementById('jobs-container');
    const jobsCount = document.getElementById('jobs-count');

    let currentUserId = null;

    // Handle form submission
    cvForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Validate form
        if (!validateForm()) {
            return;
        }

        // Show loading
        showLoading();
        hideStatus();
        
        const formData = new FormData();
        const cvFile = document.getElementById('cv-file').files[0];
        const preferredRole = document.getElementById('preferred-role').value;
        const preferredLocation = document.getElementById('preferred-location').value;
        const minSalary = document.getElementById('min-salary').value;
        const maxSalary = document.getElementById('max-salary').value;

        formData.append('cv', cvFile);
        formData.append('preferredRole', preferredRole);
        formData.append('preferredLocation', preferredLocation);
        formData.append('minSalary', minSalary);
        formData.append('maxSalary', maxSalary);

        try {
            const response = await fetch('/api/upload-cv', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (response.ok) {
                currentUserId = result.userId;
                showStatus('success', result.message);
                
                // Load matching jobs
                await loadMatchingJobs(currentUserId);
                
                // Hide upload section and show results
                setTimeout(() => {
                    uploadSection.style.display = 'none';
                    showUserPreferences();
                    showJobsSection();
                }, 1000);
                
            } else {
                showStatus('error', result.error || 'Upload failed');
            }
        } catch (error) {
            console.error('Error:', error);
            showStatus('error', 'Network error occurred');
        } finally {
            hideLoading();
        }
    });

    // Validate form inputs
    function validateForm() {
        const cvFile = document.getElementById('cv-file').files[0];
        const preferredRole = document.getElementById('preferred-role').value.trim();
        const preferredLocation = document.getElementById('preferred-location').value.trim();
        const minSalary = parseInt(document.getElementById('min-salary').value);
        const maxSalary = parseInt(document.getElementById('max-salary').value);

        if (!cvFile) {
            showStatus('error', 'Please select a CV file');
            return false;
        }

        if (!preferredRole) {
            showStatus('error', 'Please enter your preferred role');
            return false;
        }

        if (!preferredLocation) {
            showStatus('error', 'Please enter your preferred location');
            return false;
        }

        if (!minSalary || minSalary < 0) {
            showStatus('error', 'Please enter a valid minimum salary');
            return false;
        }

        if (!maxSalary || maxSalary < 0) {
            showStatus('error', 'Please enter a valid maximum salary');
            return false;
        }

        if (minSalary > maxSalary) {
            showStatus('error', 'Minimum salary cannot be greater than maximum salary');
            return false;
        }

        // Validate file type
        const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!allowedTypes.includes(cvFile.type)) {
            showStatus('error', 'Please upload a PDF, DOC, or DOCX file');
            return false;
        }

        // Validate file size (10MB)
        if (cvFile.size > 10 * 1024 * 1024) {
            showStatus('error', 'File size must be less than 10MB');
            return false;
        }

        return true;
    }

    // Load matching jobs from API
    async function loadMatchingJobs(userId) {
        try {
            const response = await fetch(`/api/jobs/${userId}`);
            const data = await response.json();

            if (response.ok) {
                displayUserPreferences(data.user);
                displayJobs(data.jobs);
            } else {
                showStatus('error', data.error || 'Failed to load jobs');
            }
        } catch (error) {
            console.error('Error loading jobs:', error);
            showStatus('error', 'Failed to load matching jobs');
        }
    }

    // Display user preferences
    function displayUserPreferences(user) {
        userPreferences.innerHTML = `
            <div class="preference-item">
                <strong>Preferred Role</strong>
                ${user.preferredRole}
            </div>
            <div class="preference-item">
                <strong>Preferred Location</strong>
                ${user.preferredLocation}
            </div>
            <div class="preference-item">
                <strong>Salary Range</strong>
                ${user.salaryRange}
            </div>
        `;
    }

    // Display jobs
    function displayJobs(jobs) {
        if (jobs.length === 0) {
            jobsContainer.innerHTML = `
                <div class="no-jobs">
                    <i class="fas fa-search"></i>
                    <h3>No matching jobs found</h3>
                    <p>Try adjusting your preferences or check back later for new opportunities.</p>
                </div>
            `;
            jobsCount.textContent = '0 jobs found';
            return;
        }

        jobsCount.textContent = `${jobs.length} job${jobs.length === 1 ? '' : 's'} found`;

        jobsContainer.innerHTML = jobs.map(job => `
            <div class="job-card animate-fade-in">
                <div class="job-title">${escapeHtml(job.title)}</div>
                <div class="job-company">${escapeHtml(job.company)}</div>
                <div class="job-location">
                    <i class="fas fa-map-marker-alt"></i>
                    ${escapeHtml(job.location)}
                </div>
                <div class="job-description">
                    ${escapeHtml(job.description)}
                </div>
                ${job.min_salary && job.max_salary ? `
                    <div class="job-salary">
                        💰 $${job.min_salary.toLocaleString()} - $${job.max_salary.toLocaleString()}
                    </div>
                ` : ''}
                <div class="job-type">${escapeHtml(job.job_type || 'Full-time')}</div>
            </div>
        `).join('');
    }

    // Show user preferences section
    function showUserPreferences() {
        preferencesSection.classList.remove('hidden');
        preferencesSection.classList.add('animate-fade-in');
    }

    // Show jobs section
    function showJobsSection() {
        jobsSection.classList.remove('hidden');
        jobsSection.classList.add('animate-fade-in');
    }

    // Show status message
    function showStatus(type, message) {
        uploadStatus.className = `status ${type}`;
        uploadStatus.textContent = message;
        uploadStatus.classList.remove('hidden');
    }

    // Hide status message
    function hideStatus() {
        uploadStatus.classList.add('hidden');
    }

    // Show loading spinner
    function showLoading() {
        loading.classList.remove('hidden');
    }

    // Hide loading spinner
    function hideLoading() {
        loading.classList.add('hidden');
    }

    // Escape HTML to prevent XSS
    function escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    }

    // File input styling
    const fileInput = document.getElementById('cv-file');
    fileInput.addEventListener('change', function(e) {
        const fileName = e.target.files[0]?.name;
        if (fileName) {
            const fileInfo = fileInput.parentNode.querySelector('.file-info');
            fileInfo.innerHTML = `<small style="color: #667eea;"><i class="fas fa-check"></i> ${fileName}</small>`;
        }
    });

    // Add salary formatting
    const salaryInputs = document.querySelectorAll('#min-salary, #max-salary');
    salaryInputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value) {
                const value = parseInt(this.value);
                if (value > 0) {
                    this.setAttribute('data-value', value.toLocaleString());
                }
            }
        });
    });
}); 