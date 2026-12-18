console.log("NSS Portal Student Script Loaded");
console.log("Current location:", window.location.href);
console.log("API_BASE:", API_BASE);

// ================= GLOBAL STATE =================
let events = [];
let donations = [];
let requests = [];
let studentEnrollments = {};
let enrollmentRequests = [];
let parentalConsents = [];
let notifications = [];

// ================= API CONFIGURATION =================
// If page is in /frontend, backend is sibling directory
const API_BASE = window.location.pathname.includes('/frontend/') ? '../backend/' : '/backend/';

// ================= UTILITY FUNCTIONS =================
function showNotification(message, type = "success") {
    const container = document.getElementById('notification-container');
    const notification = document.createElement("div");
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;

    container.appendChild(notification);

    setTimeout(() => notification.classList.add("show"), 10);

    setTimeout(() => {
        notification.classList.remove("show");
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

function formatCurrency(amount) {
    return `₹${parseFloat(amount).toLocaleString('en-IN')}`;
}

function updateLastUpdated() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    document.getElementById('lastUpdated').textContent = `Last updated: ${timeString}`;
}

// ================= API FUNCTIONS =================
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    console.log('Making API request to:', url);

    try {
        console.log('Fetch options:', options);
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        console.log('Response status:', response.status);
        console.log('Response headers:', Object.fromEntries(response.headers.entries()));

        const text = await response.text();
        console.log('Raw response text:', text);

        let data;
        try {
            data = JSON.parse(text);
            console.log('Parsed JSON data:', data);
        } catch (jsonErr) {
            console.error('JSON parse error:', jsonErr);
            throw new Error(`Invalid JSON response (status ${response.status}): ${text.slice(0,256)}`);
        }

        if (!response.ok) {
            throw new Error(data.error || `HTTP ${response.status}`);
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        showNotification(`API Error: ${error.message}`, 'error');
        throw error;
    }
}

// ================= EVENT MANAGEMENT =================
function createEvent(e) {
    // Handle both direct calls and event listener calls
    if (e && typeof e.preventDefault === 'function') {
        e.preventDefault();
        e.stopPropagation();
    }
    
    console.log("🚀 Creating event...", e);

    // Get form values
    const name = document.getElementById("eventName")?.value?.trim();
    const date = document.getElementById("eventDate")?.value;
    const time = document.getElementById("eventTime")?.value;
    const faculty = document.getElementById("facultyName")?.value?.trim();
    const contact = document.getElementById("facultyContact")?.value?.trim();
    const venue = document.getElementById("venue")?.value?.trim();
    const description = document.getElementById("description")?.value?.trim();
    const refreshment = document.getElementById("refreshment")?.value?.trim();
    const late = document.getElementById("lateEvent")?.checked;

    console.log("📋 Form values:", {name, date, time, faculty, contact, venue, description, refreshment, late});

    // Validation
    if (!name || !date || !time || !faculty || !contact || !venue || !refreshment) {
        console.error("❌ Validation failed - missing required fields");
        showNotification("Please fill all required fields!", "error");
        return false;
    }

    // Prepare form data
    const formData = {
        name,
        date,
        time,
        faculty,
        contact,
        venue,
        refreshment,
        description,
        late
    };

    console.log("📤 Sending to API:", formData);

    // Handle async operations
    (async () => {
        try {
            const result = await apiRequest('create_event.php', {
                method: 'POST',
                body: JSON.stringify(formData)
            });

            console.log("✅ Event created successfully:", result);
            showNotification(`✅ Event "${name}" created successfully!`, "success");
            clearEventForm();
            await loadAdminEvents();
            updateAnalytics();

        } catch (error) {
            console.error("❌ Error creating event:", error);
        }
    })();
    
    return false;
}

function clearEventForm() {
    document.getElementById("eventForm").reset();
}

async function loadAdminEvents() {
    try {
        const data = await apiRequest('get_events.php');
        events = data.events || [];
        displayAdminEvents(events);
    } catch (error) {
        document.getElementById("adminEventList").innerHTML =
            '<div class="empty-state"><i class="fas fa-calendar-times"></i><p>Unable to load events</p></div>';
    }
}

function displayAdminEvents(events) {
    const container = document.getElementById("adminEventList");

    if (!events || events.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-plus"></i>
                <h3>No Events Created</h3>
                <p>Create your first event to get started</p>
            </div>
        `;
        return;
    }

    container.innerHTML = events.map(event => `
        <div class="event-card">
            <div class="event-header">
                <h3>${event.name}</h3>
                ${event.late ? '<span class="status-pending">Late Night Event</span>' : ''}
            </div>
            <div class="event-details">
                <p><strong>Date:</strong> ${formatDate(event.date)} at ${event.time}</p>
                <p><strong>Faculty:</strong> ${event.faculty} (${event.contact})</p>
                <p><strong>Venue:</strong> ${event.venue}</p>
                <p><strong>Refreshments:</strong> ${event.refreshment}</p>
                <p><strong>Description:</strong> ${event.description || "No description provided"}</p>
                <p><strong>Enrolled Students:</strong> ${event.enrolled_count || 0}</p>
            </div>
            <div class="event-actions">
                <button class="btn btn-secondary btn-small" onclick="viewEventDetails(${event.id})">
                    <i class="fas fa-eye"></i> View Details
                </button>
                <button class="btn btn-danger btn-small" onclick="deleteEvent(${event.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
}

function viewEventDetails(eventId) {
    // For now, just show a notification
    showNotification("View details feature coming soon!", "success");
}

function deleteEvent(eventId) {
    if (confirm("Are you sure you want to delete this event?")) {
        showNotification("Delete feature coming soon!", "success");
    }
}

// ================= ENROLLMENT MANAGEMENT =================
async function loadEnrollments() {
    try {
        const data = await apiRequest('get_enrollments.php');
        displayEnrollments(data.enrollments);
    } catch (error) {
        document.getElementById("enrollmentList").innerHTML =
            '<div class="empty-state"><i class="fas fa-users"></i><p>Unable to load enrollments</p></div>';
    }
}

function displayEnrollments(enrollments) {
    const container = document.getElementById("enrollmentList");

    if (!enrollments || enrollments.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-user-plus"></i>
                <h3>No Enrollments Yet</h3>
                <p>Students will appear here once they enroll in events</p>
            </div>
        `;
        return;
    }

    // Group by event
    const grouped = {};
    enrollments.forEach(item => {
        if (!grouped[item.name]) {
            grouped[item.name] = {
                event_name: item.name,
                date: item.date,
                time: item.time,
                faculty: item.faculty,
                students: []
            };
        }
        grouped[item.name].students.push({
            name: item.student_name,
            enrolled_at: item.enrolled_at
        });
    });

    container.innerHTML = Object.values(grouped).map(event => `
        <div style="margin-bottom: 2rem;">
            <h3 style="color: #1e293b; margin-bottom: 1rem; font-size: 1.25rem;">
                ${event.event_name} - ${formatDate(event.date)} at ${event.time}
            </h3>
            <div style="background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                ${event.students.map(student => `
                    <div class="enrollment-item">
                        <div class="enrollment-info">
                            <h4>${student.name}</h4>
                            <p>Enrolled on ${new Date(student.enrolled_at).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <button class="btn btn-secondary btn-small" onclick="markAttendance('${student.name}', '${event.event_name}')">
                                <i class="fas fa-check"></i> Mark Present
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

function markAttendance(studentName, eventName) {
    showNotification(`Marked ${studentName} present for ${eventName}`, "success");
}

// ================= DONATION MANAGEMENT =================
async function addDonation(donorName, amount, eventName = '', message = '') {
    try {
        const result = await apiRequest('add_donation.php', {
            method: 'POST',
            body: JSON.stringify({
                donor_name: donorName,
                amount: parseFloat(amount),
                event_name: eventName,
                message: message
            })
        });

        showNotification(`✅ Donation of ₹${amount} recorded successfully!`, "success");
        return result;
    } catch (error) {
        // Error already shown by apiRequest
        throw error;
    }
}

async function loadDonations() {
    try {
        const data = await apiRequest('get_donations.php');
        displayDonations(data.donations, data.stats);
    } catch (error) {
        document.getElementById("donationRecords").innerHTML =
            '<div class="empty-state"><i class="fas fa-hand-holding-heart"></i><p>Unable to load donations</p></div>';
    }
}

function displayDonations(donations, stats) {
    // Update stats
    document.getElementById('adminTotalDonations').textContent = formatCurrency(stats.total_amount);
    document.getElementById('adminDonorCount').textContent = stats.total_donors;
    document.getElementById('adminAvgDonation').textContent = formatCurrency(stats.avg_donation);

    const container = document.getElementById("donationRecords");

    if (!donations || donations.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-hand-holding-heart"></i>
                <h3>No Donations Yet</h3>
                <p>Donations will appear here when students contribute</p>
            </div>
        `;
        return;
    }

    container.innerHTML = donations.map(donation => `
        <div class="donation-item">
            <div class="donation-info">
                <h4>${donation.donor_name}</h4>
                <p><strong>Amount:</strong> ${formatCurrency(donation.amount)}</p>
                ${donation.event_name ? `<p><strong>Event:</strong> ${donation.event_name}</p>` : ''}
                <p><strong>Date:</strong> ${new Date(donation.donated_at).toLocaleDateString()}</p>
            </div>
        </div>
    `).join('');
}

// ================= SERVICE REQUEST MANAGEMENT =================
async function addServiceRequest(studentName, requestType, description) {
    try {
        const result = await apiRequest('add_service_request.php', {
            method: 'POST',
            body: JSON.stringify({
                student_name: studentName,
                request_type: requestType,
                description: description
            })
        });

        showNotification(`✅ Service request submitted successfully!`, "success");
        return result;
    } catch (error) {
        // Error already shown by apiRequest
        throw error;
    }
}

async function loadServiceRequests() {
    try {
        const data = await apiRequest('get_service_requests.php');
        displayServiceRequests(data.requests);
    } catch (error) {
        document.getElementById("requestRecords").innerHTML =
            '<div class="empty-state"><i class="fas fa-concierge-bell"></i><p>Unable to load service requests</p></div>';
    }
}

function displayServiceRequests(requests) {
    const container = document.getElementById("requestRecords");

    if (!requests || requests.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-concierge-bell"></i>
                <h3>No Service Requests</h3>
                <p>Service requests from students will appear here</p>
            </div>
        `;
        return;
    }

    container.innerHTML = requests.map(request => `
        <div class="request-item">
            <div class="request-header">
                <h4>${request.student_name}</h4>
                <span class="status status-${request.status}">${request.status}</span>
            </div>
            <div class="request-details">
                <p><strong>Type:</strong> ${request.request_type}</p>
                <p><strong>Description:</strong> ${request.description}</p>
                <p><strong>Date:</strong> ${new Date(request.created_at).toLocaleDateString()}</p>
            </div>
            <div class="request-actions">
                ${request.status === 'pending' ? `
                    <button class="btn btn-secondary btn-small" onclick="updateRequestStatus(${request.id}, 'approved')">
                        <i class="fas fa-check"></i> Approve
                    </button>
                    <button class="btn btn-danger btn-small" onclick="updateRequestStatus(${request.id}, 'rejected')">
                        <i class="fas fa-times"></i> Reject
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

function updateRequestStatus(requestId, status) {
    showNotification(`Request ${status} successfully!`, "success");
    // In a real implementation, you'd call an API to update the status
    // For now, just refresh the requests
    setTimeout(() => loadServiceRequests(), 1000);
}

// ================= ENROLLMENT REQUEST MANAGEMENT =================
async function loadEnrollmentRequests() {
    // For now, enrollment requests are handled directly through enrollments
    // In a real system, you might have a separate approval process
    const container = document.getElementById("enrollmentRequests");
    container.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-user-plus"></i>
            <h3>No Pending Requests</h3>
            <p>All enrollment requests are processed automatically</p>
        </div>
    `;
}

// ================= PARENTAL CONSENTS MANAGEMENT =================
async function loadParentalConsents() {
    // Parental consents are checked during enrollment
    const container = document.getElementById("parentalConsents");
    container.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-shield-alt"></i>
            <h3>Parental Consents</h3>
            <p>Late night event consents are collected during enrollment</p>
        </div>
    `;
}

// ================= ATTENDANCE MANAGEMENT =================
async function loadAttendanceManagement() {
    const container = document.getElementById("attendanceManagement");
    if (!container) return;

    try {
        const data = await apiRequest('get_enrollments.php');
        displayAttendanceManagement(data.enrollments);
    } catch (error) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-check"></i>
                <h3>Attendance Management</h3>
                <p>Unable to load attendance data</p>
            </div>
        `;
    }
}

// ================= STUDENT PORTAL FUNCTIONS =================
async function displayEvents() {
    try {
        const data = await apiRequest('get_events.php');
        const container = document.getElementById("eventList");

        if (!container) return;

        const events = data.events;

        if (events.length === 0) {
            container.innerHTML = `<div class="empty-state">No events available at the moment</div>`;
            return;
        }

        container.innerHTML = events.map(event => `
            <div class="event-card">
                <div class="event-header">
                    <h3>${event.name}</h3>
                    ${event.late ? '<span class="status-pending">Late Night Event</span>' : ''}
                </div>
                <div class="event-details">
                    <p><strong>Date:</strong> ${formatDate(event.date)} at ${event.time}</p>
                    <p><strong>Faculty:</strong> ${event.faculty} (${event.contact})</p>
                    <p><strong>Venue:</strong> ${event.venue}</p>
                    <p><strong>Refreshments:</strong> ${event.refreshment}</p>
                    <p><strong>Description:</strong> ${event.description || "No description provided"}</p>
                    <p><strong>Enrolled Students:</strong> ${event.enrolled_count || 0}</p>
                </div>
                <div class="event-actions">
                    <button class="btn btn-primary btn-small" onclick="enrollStudent(${event.id}, '${event.name}', ${event.late})">
                        <i class="fas fa-user-plus"></i> Enroll Now
                    </button>
                </div>
            </div>
        `).join('');

    } catch (error) {
        const container = document.getElementById("eventList");
        if (container) {
            container.innerHTML = `<div class="empty-state">Unable to load events</div>`;
        }
    }
}

async function enrollStudent(eventId, eventName, isLate) {
    const studentName = prompt("Enter your full name:");

    if (!studentName || !studentName.trim()) {
        showNotification("Please enter your name!", "error");
        return;
    }

    if (isLate) {
        const consent = confirm("This is a late night event. Do you have parental consent?");
        if (!consent) {
            showNotification("Parental consent required for late night events", "error");
            return;
        }
    }

    try {
        const result = await apiRequest('enroll_student.php', {
            method: 'POST',
            body: JSON.stringify({
                event_id: eventId,
                student_name: studentName.trim()
            })
        });

        showNotification(`✅ Successfully enrolled in "${result.event_name}"! Faculty "${result.faculty}" has been notified.`, "success");

        // Refresh events display
        await displayEvents();

    } catch (error) {
        // Error already shown by apiRequest
    }
}

// ================= DONATION FUNCTIONS (STUDENT) =================
function displayDonationForm() {
    const container = document.getElementById("donate-tab");
    if (!container) return;

    container.innerHTML = `
        <h2>Make a Donation</h2>
        <form id="donationForm" class="donation-form">
            <div class="form-group">
                <label for="donorName">Your Name *</label>
                <input type="text" id="donorName" placeholder="Enter your full name" required>
            </div>
            <div class="form-group">
                <label for="donationAmount">Amount (₹) *</label>
                <input type="number" id="donationAmount" placeholder="Enter amount" min="1" step="0.01" required>
            </div>
            <div class="form-group">
                <label for="donationEvent">Event (Optional)</label>
                <select id="donationEvent">
                    <option value="">General Donation</option>
                </select>
            </div>
            <div class="form-group">
                <label for="donationMessage">Message (Optional)</label>
                <textarea id="donationMessage" placeholder="Leave a message" rows="3"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Donate Now</button>
        </form>
        <div id="donationStats"></div>
    `;

    // Load events for donation dropdown
    loadEventsForDonation();

    // Add form submit handler
    document.getElementById("donationForm").addEventListener("submit", async function(e) {
        e.preventDefault();

        const donorName = document.getElementById("donorName").value.trim();
        const amount = document.getElementById("donationAmount").value;
        const eventName = document.getElementById("donationEvent").value;
        const message = document.getElementById("donationMessage").value.trim();

        if (!donorName || !amount) {
            showNotification("Please fill in your name and amount!", "error");
            return;
        }

        try {
            await addDonation(donorName, amount, eventName, message);
            this.reset();
            displayDonationStats();
        } catch (error) {
            // Error already shown
        }
    });

    displayDonationStats();
}

async function loadEventsForDonation() {
    try {
        const data = await apiRequest('get_events.php');
        const select = document.getElementById("donationEvent");

        if (data.events && data.events.length > 0) {
            select.innerHTML = '<option value="">General Donation</option>' +
                data.events.map(event => `<option value="${event.name}">${event.name}</option>`).join('');
        }
    } catch (error) {
        console.error('Failed to load events for donation:', error);
    }
}

async function displayDonationStats() {
    try {
        const data = await apiRequest('get_donations.php');
        const stats = data.stats;

        const statsContainer = document.getElementById("donationStats");
        statsContainer.innerHTML = `
            <h3>Donation Statistics</h3>
            <div class="stats-grid">
                <div class="stat-card">
                    <h3>Total Donations</h3>
                    <span>${formatCurrency(stats.total_amount)}</span>
                </div>
                <div class="stat-card">
                    <h3>Number of Donors</h3>
                    <span>${stats.total_donors}</span>
                </div>
                <div class="stat-card">
                    <h3>Average Donation</h3>
                    <span>${formatCurrency(stats.avg_donation)}</span>
                </div>
            </div>
            <h4>Recent Donations</h4>
            <div id="recentDonations"></div>
        `;

        // Show recent donations
        const recentDonations = data.donations.slice(0, 5);
        const donationsContainer = document.getElementById("recentDonations");

        if (recentDonations.length > 0) {
            donationsContainer.innerHTML = recentDonations.map(donation => `
                <div class="donation-item">
                    <strong>${donation.donor_name}</strong> - ${formatCurrency(donation.amount)}
                    ${donation.event_name ? ` for ${donation.event_name}` : ''}
                    <small>(${new Date(donation.donated_at).toLocaleDateString()})</small>
                </div>
            `).join('');
        } else {
            donationsContainer.innerHTML = '<p>No donations yet.</p>';
        }

    } catch (error) {
        document.getElementById("donationStats").innerHTML = '<p>Unable to load donation statistics.</p>';
    }
}

// ================= SERVICE REQUEST FUNCTIONS (STUDENT) =================
function displayServiceRequestForm() {
    const container = document.getElementById("service-tab");
    if (!container) return;

    container.innerHTML = `
        <h2>Submit Service Request</h2>
        <form id="serviceForm" class="service-form">
            <div class="form-group">
                <label for="requestorName">Your Name *</label>
                <input type="text" id="requestorName" placeholder="Enter your full name" required>
            </div>
            <div class="form-group">
                <label for="serviceCategory">Category *</label>
                <select id="serviceCategory" required>
                    <option value="">Select Category</option>
                    <option value="health">Health & Wellness</option>
                    <option value="education">Education</option>
                    <option value="environment">Environment</option>
                    <option value="disaster">Disaster Relief</option>
                    <option value="other">Other</option>
                </select>
            </div>
            <div class="form-group">
                <label for="serviceRequest">Description *</label>
                <textarea id="serviceRequest" placeholder="Describe your service request" required rows="4"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Submit Request</button>
        </form>
        <div id="myRequests"></div>
    `;

    // Add form submit handler
    document.getElementById("serviceForm").addEventListener("submit", async function(e) {
        e.preventDefault();

        const studentName = document.getElementById("requestorName").value.trim();
        const requestType = document.getElementById("serviceCategory").value;
        const description = document.getElementById("serviceRequest").value.trim();

        if (!studentName || !requestType || !description) {
            showNotification("Please fill all required fields!", "error");
            return;
        }

        try {
            await addServiceRequest(studentName, requestType, description);
            this.reset();
            displayMyRequests();
        } catch (error) {
            // Error already shown
        }
    });

    displayMyRequests();
}

async function displayMyRequests() {
    // For demo purposes, show all requests (in real app, filter by user)
    try {
        const data = await apiRequest('get_service_requests.php');
        const requests = data.requests;

        const container = document.getElementById("myRequests");
        container.innerHTML = `
            <h3>All Service Requests</h3>
            ${requests.length > 0 ? requests.map(request => `
                <div class="request-item">
                    <div class="request-header">
                        <strong>${request.student_name}</strong>
                        <span class="status status-${request.status}">${request.status}</span>
                    </div>
                    <div class="request-details">
                        <p><strong>Type:</strong> ${request.request_type}</p>
                        <p><strong>Description:</strong> ${request.description}</p>
                        <p><strong>Date:</strong> ${new Date(request.created_at).toLocaleDateString()}</p>
                    </div>
                </div>
            `).join('') : '<p>No service requests yet.</p>'}
        `;

    } catch (error) {
        document.getElementById("myRequests").innerHTML = '<p>Unable to load requests.</p>';
    }
}

// ================= NOTIFICATIONS FUNCTIONS =================
function displayNotifications() {
    const container = document.getElementById("studentNotifications");
    if (!container) return;

    // For now, show a placeholder. In a real app, you'd have a notifications system
    container.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-bell"></i>
            <h3>No New Notifications</h3>
            <p>You'll receive notifications about new events and updates here.</p>
        </div>
    `;
}

// ================= MY EVENTS FUNCTIONS =================
function displayMyEvents() {
    const container = document.getElementById("enrolledList");
    if (!container) return;

    // For demo purposes, show a placeholder. In a real app, you'd track user enrollments
    container.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-calendar-check"></i>
            <h3>My Enrolled Events</h3>
            <p>Events you've enrolled in will appear here.</p>
        </div>
    `;
}

// ================= STATISTICS FUNCTIONS =================
async function displayStatistics() {
    const container = document.getElementById("stats-tab");
    if (!container) return;

    try {
        const [eventsData, enrollmentsData, donationsData, requestsData] = await Promise.all([
            apiRequest('get_events.php'),
            apiRequest('get_enrollments.php'),
            apiRequest('get_donations.php'),
            apiRequest('get_service_requests.php')
        ]);

        container.innerHTML = `
            <h2>Portal Statistics</h2>
            <div class="stats-grid">
                <div class="stat-card">
                    <h3>Total Events</h3>
                    <span id="statTotalEvents">${eventsData.events.length}</span>
                </div>
                <div class="stat-card">
                    <h3>Total Enrollments</h3>
                    <span id="statUserEnrollments">${enrollmentsData.enrollments.length}</span>
                </div>
                <div class="stat-card">
                    <h3>Total Donated</h3>
                    <span id="statTotalDonated">${formatCurrency(donationsData.stats.total_amount)}</span>
                </div>
                <div class="stat-card">
                    <h3>Service Requests</h3>
                    <span id="statServiceRequests">${requestsData.total}</span>
                </div>
            </div>
        `;

    } catch (error) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-chart-bar"></i><p>Unable to load statistics</p></div>';
    }
}

// ================= HOME PAGE FUNCTIONS =================
async function loadHomeStats() {
    try {
        const eventsData = await apiRequest('get_events.php');
        const enrollmentsData = await apiRequest('get_enrollments.php');

        document.getElementById('totalEvents').textContent = eventsData.events.length;
        document.getElementById('totalStudents').textContent = new Set(enrollmentsData.enrollments.map(e => e.student_name)).size;
        document.getElementById('totalDonations').textContent = '₹0'; // Placeholder
        document.getElementById('totalHours').textContent = '0'; // Placeholder

    } catch (error) {
        console.error('Failed to load home stats:', error);
    }
}

// ================= TAB MANAGEMENT =================
function switchTab(tabName, element) {
    // Update navigation
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    if (element) element.classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.getElementById(tabName + '-tab').classList.add('active');

    // Load data for specific tabs
    if (tabName === 'events') {
        displayStudentEvents();
    } else if (tabName === 'notifications') {
        displayNotifications();
    } else if (tabName === 'enrolled') {
        displayMyEvents();
    } else if (tabName === 'donate') {
        displayDonationForm();
    } else if (tabName === 'service') {
        displayServiceRequestForm();
    } else if (tabName === 'stats') {
        displayStatistics();
    }
}

function switchAdminTab(tabName, element) {
    // Update admin sidebar navigation state
    document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
    if (element) element.classList.add('active');

    // Update admin tab content panels
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    const activeTab = document.getElementById(tabName + '-tab');
    if (activeTab) {
        activeTab.classList.add('active');
    }

    // Update page header text for admin
    const titles = {
        'create': 'Create New Event',
        'events': 'Manage Events',
        'enrollmentRequests': 'Enrollment Requests',
        'parentalConsents': 'Parental Consents',
        'attendance': 'Attendance Management',
        'enrollments': 'Event Enrollments',
        'donations': 'Donations',
        'requests': 'Service Requests',
        'analytics': 'Portal Analytics'
    };
    const title = titles[tabName] || 'Admin Dashboard';
    document.getElementById('page-title').textContent = title;
    document.getElementById('page-subtitle').textContent = 'Manage NSS events and activities';

    // Load tab-specific data
    if (tabName === 'events') {
        loadAdminEvents();
    } else if (tabName === 'enrollments') {
        loadEnrollments();
    } else if (tabName === 'enrollmentRequests') {
        loadEnrollmentRequests();
    } else if (tabName === 'parentalConsents') {
        loadParentalConsents();
    } else if (tabName === 'attendance') {
        loadAttendanceManagement();
    } else if (tabName === 'donations') {
        loadDonations();
    } else if (tabName === 'requests') {
        loadServiceRequests();
    } else if (tabName === 'analytics') {
        updateAnalytics();
    }
}

// ================= STUDENT EVENT DISPLAY =================
async function displayStudentEvents() {
    console.log("displayStudentEvents called");
    const container = document.getElementById("eventList");
    console.log("Container found:", !!container);
    console.log("Container element:", container);
    if (!container) {
        console.error("eventList container not found!");
        return;
    }

    try {
        console.log("Making API request to:", API_BASE + 'get_events.php');
        const data = await apiRequest('get_events.php');
        console.log("API response received:", data);
        const events = data.events;
        console.log("Events array:", events);

        if (!events || events.length === 0) {
            console.log("No events found, showing empty state");
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-times"></i>
                    <h3>No Events Available</h3>
                    <p>Check back later for upcoming NSS events.</p>
                </div>
            `;
            return;
        }

        console.log("Rendering", events.length, "events");
        const html = events.map(event => `
            <div class="event-card">
                <div class="event-header">
                    <h3>${event.name}</h3>
                    ${event.late ? '<span class="status-pending">Late Night Event</span>' : ''}
                </div>
                <div class="event-details">
                    <p><strong>Date:</strong> ${formatDate(event.date)} at ${event.time}</p>
                    <p><strong>Faculty:</strong> ${event.faculty} (${event.contact})</p>
                    <p><strong>Venue:</strong> ${event.venue}</p>
                    <p><strong>Refreshments:</strong> ${event.refreshment}</p>
                    <p><strong>Description:</strong> ${event.description || "No description provided"}</p>
                    <p><strong>Enrolled Students:</strong> ${event.enrolled_count || 0}</p>
                </div>
                <div class="event-actions">
                    <button class="btn btn-primary" onclick="enrollInEvent(${event.id}, '${event.name}', ${event.late})">
                        <i class="fas fa-user-plus"></i> Enroll Now
                    </button>
                </div>
            </div>
        `).join('');

        console.log("Generated HTML:", html.substring(0, 200) + "...");
        container.innerHTML = html;
        console.log("HTML set to container");

    } catch (error) {
        console.error("Error in displayStudentEvents:", error);
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Unable to Load Events</h3>
                <p>Please check your connection and try again.</p>
            </div>
        `;
    }
}

async function enrollInEvent(eventId, eventName, isLate) {
    const studentName = prompt("Enter your full name to enroll:");
    if (!studentName || !studentName.trim()) return;

    if (isLate) {
        const consent = confirm("This is a late-night event (ends after 8 PM). Parental consent is required. Do you have parental permission?");
        if (!consent) {
            showNotification("Parental consent required for late-night events.", "error");
            return;
        }
    }

    try {
        const result = await apiRequest('enroll_student.php', {
            method: 'POST',
            body: JSON.stringify({
                event_id: eventId,
                student_name: studentName.trim()
            })
        });

        showNotification(`✅ Successfully enrolled in "${eventName}"!`, "success");
        displayStudentEvents(); // Refresh the events list

    } catch (error) {
        // Error already shown by apiRequest
    }
}

function displayEnrolledEvents() {
  const container = document.getElementById("enrolledList");
  if (!container) return;

  container.innerHTML = "";

  const enrolledEvents = events.filter(e => e.students.length > 0);

  if (enrolledEvents.length === 0) {
    container.innerHTML = `<div class="empty-state">You haven't enrolled in any events yet</div>`;
    return;
  }

  enrolledEvents.forEach(event => {
    const eventCard = document.createElement("div");
    eventCard.className = "event-card";

    eventCard.innerHTML = `
      <h3>${event.name}</h3>
      <div class="event-meta">
        <div class="event-meta-item">Date: <strong>${formatDate(event.date)} @ ${event.time}</strong></div>
        <div class="event-meta-item">Faculty: <strong>${event.faculty}</strong></div>
        <div class="event-meta-item">Venue: <strong>${event.venue}</strong></div>
      </div>
      <p><strong>Refreshments:</strong> ${event.refreshment}</p>
      <p style="color: #28a745; margin: 10px 0; font-weight: bold;">✓ You are enrolled in this event</p>
    `;

    container.appendChild(eventCard);
  });
}

// ================= ADMIN ENROLLMENT MANAGEMENT =================
function displayEnrollmentRequests() {
  const container = document.getElementById("enrollmentRequests");
  if (!container) return;

  container.innerHTML = "";

  const pendingRequests = enrollmentRequests.filter(r => r.status === "pending");

  if (pendingRequests.length === 0) {
    container.innerHTML = `<div class="empty-state">No pending enrollment requests</div>`;
    return;
  }

  pendingRequests.forEach(request => {
    const event = events.find(e => e.id === request.eventId);
    const consent = request.parentalConsentId ? parentalConsents.find(c => c.id === request.parentalConsentId) : null;

    const requestCard = document.createElement("div");
    requestCard.className = "request-card";

    requestCard.innerHTML = `
      <div class="request-header">
        <h4>${request.studentName}</h4>
        <span class="request-status status-pending">Pending</span>
      </div>
      <div class="request-details">
        <p><strong>Event:</strong> ${request.eventName}</p>
        <p><strong>Requested:</strong> ${formatDate(request.requestDate)}</p>
        ${consent ? `<p><strong>Parental Consent:</strong> ${consent.status === 'approved' ? '✅ Approved' : consent.status === 'rejected' ? '❌ Rejected' : '⏳ Pending'}</p>` : ''}
      </div>
      <div class="request-actions">
        <button class="btn btn-success btn-small" onclick="approveEnrollment(${request.id})">Approve</button>
        <button class="btn btn-danger btn-small" onclick="rejectEnrollment(${request.id})">Reject</button>
      </div>
    `;

    container.appendChild(requestCard);
  });
}

function approveEnrollment(requestId) {
  const request = enrollmentRequests.find(r => r.id === requestId);
  if (!request) return;

  request.status = "approved";
  const event = events.find(e => e.id === request.eventId);

  if (event && !event.students.includes(request.studentName)) {
    event.students.push(request.studentName);

    if (!studentEnrollments[request.studentName]) {
      studentEnrollments[request.studentName] = [];
    }
    studentEnrollments[request.studentName].push(request.eventId);
  }

  // Create notification for student
  const notification = {
    id: Date.now(),
    type: "enrollment_approved",
    title: "Enrollment Approved!",
    message: `Your enrollment request for "${request.eventName}" has been approved!`,
    eventId: request.eventId,
    timestamp: new Date().toISOString(),
    read: false,
    studentName: request.studentName
  };
  notifications.push(notification);

  saveData();
  showNotification(`✅ Enrollment approved for ${request.studentName}`, "success");
  displayEnrollmentRequests();
  displayEnrollments();
}

function rejectEnrollment(requestId) {
  const request = enrollmentRequests.find(r => r.id === requestId);
  if (!request) return;

  request.status = "rejected";

  // Create notification for student
  const notification = {
    id: Date.now(),
    type: "enrollment_rejected",
    title: "Enrollment Rejected",
    message: `Your enrollment request for "${request.eventName}" has been rejected.`,
    eventId: request.eventId,
    timestamp: new Date().toISOString(),
    read: false,
    studentName: request.studentName
  };
  notifications.push(notification);

  saveData();
  showNotification(`❌ Enrollment rejected for ${request.studentName}`, "error");
  displayEnrollmentRequests();
}

// ================= PARENTAL CONSENT MANAGEMENT =================
function displayParentalConsents() {
  const container = document.getElementById("parentalConsents");
  if (!container) return;

  container.innerHTML = "";

  const pendingConsents = parentalConsents.filter(c => c.status === "pending");

  if (pendingConsents.length === 0) {
    container.innerHTML = `<div class="empty-state">No pending parental consents</div>`;
    return;
  }

  pendingConsents.forEach(consent => {
    const event = events.find(e => e.id === consent.eventId);
    const request = enrollmentRequests.find(r => r.id === consent.requestId);

    const consentCard = document.createElement("div");
    consentCard.className = "consent-card";

    consentCard.innerHTML = `
      <div class="consent-header">
        <h4>Parental Consent Required</h4>
        <span class="consent-status status-pending">Pending</span>
      </div>
      <div class="consent-details">
        <p><strong>Student:</strong> ${consent.studentName}</p>
        <p><strong>Event:</strong> ${consent.eventName}</p>
        <p><strong>Parent/Guardian:</strong> ${consent.parentName}</p>
        <p><strong>Contact:</strong> ${consent.parentContact}</p>
        <p><strong>Requested:</strong> ${formatDate(consent.requestDate)}</p>
        <p><strong>Reason:</strong> Late night event (ends after 8 PM)</p>
      </div>
      <div class="consent-actions">
        <button class="btn btn-success btn-small" onclick="approveParentalConsent(${consent.id})">Approve Consent</button>
        <button class="btn btn-danger btn-small" onclick="rejectParentalConsent(${consent.id})">Reject Consent</button>
      </div>
    `;

    container.appendChild(consentCard);
  });
}

function approveParentalConsent(consentId) {
  const consent = parentalConsents.find(c => c.id === consentId);
  if (!consent) return;

  consent.status = "approved";
  consent.approvedDate = new Date().toISOString();

  // Create notification for student
  const notification = {
    id: Date.now(),
    type: "consent_approved",
    title: "Parental Consent Approved!",
    message: `Parental consent for "${consent.eventName}" has been approved! You can now participate in the event.`,
    eventId: consent.eventId,
    timestamp: new Date().toISOString(),
    read: false,
    studentName: consent.studentName
  };
  notifications.push(notification);

  saveData();
  showNotification(`✅ Parental consent approved for ${consent.studentName}`, "success");
  displayParentalConsents();
}

function rejectParentalConsent(consentId) {
  const consent = parentalConsents.find(c => c.id === consentId);
  if (!consent) return;

  consent.status = "rejected";
  consent.rejectedDate = new Date().toISOString();

  // Create notification for student
  const notification = {
    id: Date.now(),
    type: "consent_rejected",
    title: "Parental Consent Rejected",
    message: `Parental consent for "${consent.eventName}" has been rejected. You cannot participate in this late night event.`,
    eventId: consent.eventId,
    timestamp: new Date().toISOString(),
    read: false,
    studentName: consent.studentName
  };
  notifications.push(notification);

  // Also reject the enrollment request
  const request = enrollmentRequests.find(r => r.id === consent.requestId);
  if (request) {
    request.status = "rejected";
  }

  saveData();
  showNotification(`❌ Parental consent rejected for ${consent.studentName}`, "error");
  displayParentalConsents();
  displayEnrollmentRequests();
}

// ================= ATTENDANCE MANAGEMENT =================
function displayAttendanceManagement(enrollments) {
  const container = document.getElementById("attendanceManagement");
  if (!container) return;

  container.innerHTML = "";

  const filtered = enrollments.filter(row => row.student_name);
  if (!filtered.length) {
    container.innerHTML = `<div class="empty-state">No enrolled students found for attendance</div>`;
    return;
  }

  const grouped = filtered.reduce((acc, row) => {
    const key = row.id;
    if (!acc[key]) {
      acc[key] = {
        id: row.id,
        name: row.event_name,
        date: row.date,
        time: row.time,
        faculty: row.faculty,
        students: []
      };
    }
    acc[key].students.push({
      name: row.student_name,
      status: row.attendance_status || 'not_marked',
      marked_at: row.marked_at
    });
    return acc;
  }, {});

  Object.values(grouped).forEach(event => {
    const eventCard = document.createElement("div");
    eventCard.className = "attendance-card";

    eventCard.innerHTML = `
      <div class="attendance-header">
        <h4>${event.name}</h4>
        <p>${formatDate(event.date)} at ${event.time}</p>
      </div>
      <div class="attendance-students">
        <p><strong>Enrolled Students (${event.students.length}):</strong></p>
        <div class="student-list">
          ${event.students.map(student => `
            <div class="student-attendance">
              <span>${student.name}</span>
              <div class="attendance-buttons">
                <button class="btn btn-success btn-tiny" onclick="markAttendance(${event.id}, ${JSON.stringify(student.name)}, 'present')">Present</button>
                <button class="btn btn-warning btn-tiny" onclick="markAttendance(${event.id}, ${JSON.stringify(student.name)}, 'absent')">Absent</button>
              </div>
              <span class="attendance-status">${student.status === 'not_marked' ? 'Not marked' : student.status.charAt(0).toUpperCase() + student.status.slice(1)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    container.appendChild(eventCard);
  });
}

async function markAttendance(eventId, studentName, status) {
  try {
    await apiRequest('mark_attendance.php', {
      method: 'POST',
      body: JSON.stringify({
        event_id: eventId,
        student_name: studentName,
        status: status
      })
    });

    showNotification(`✅ Attendance marked: ${studentName} - ${status}`, "success");
    await loadAttendanceManagement();
  } catch (error) {
    // error shown by apiRequest
  }
}

// ================= HOME PAGE STATS =================
function loadHomeStats() {
  const totalEventsEl = document.getElementById("totalEvents");
  const totalStudentsEl = document.getElementById("totalStudents");
  const totalDonationsEl = document.getElementById("totalDonations");
  const totalHoursEl = document.getElementById("totalHours");

  if (totalEventsEl) totalEventsEl.textContent = events.length;
  if (totalStudentsEl) totalStudentsEl.textContent = Object.keys(studentEnrollments).length;
  if (totalDonationsEl) totalDonationsEl.textContent = "₹" + donations.reduce((sum, d) => sum + d.amount, 0).toLocaleString();
  if (totalHoursEl) totalHoursEl.textContent = Math.floor(Math.random() * 1000) + 500; // Mock data for demo
}

// ================= DONATION MODULE =================
function donate() {
  const name = document.getElementById("donorName").value.trim();
  const amount = document.getElementById("donationAmount").value;
  const message = document.getElementById("donationMessage").value.trim();

  if (!name || !amount) {
    showNotification("Please fill all required fields", "error");
    return;
  }

  if (amount <= 0) {
    showNotification("Donation amount must be greater than 0", "error");
    return;
  }

  donations.push({
    id: Date.now(),
    name,
    amount: parseFloat(amount),
    message,
    date: new Date().toISOString()
  });

  saveData();

  showNotification(`Thank you, ${name}! Your donation has been received.`, "success");
  document.getElementById("donationForm").reset();
  displayDonationStats();
}

function displayDonationStats() {
  if (!document.getElementById("donationStats")) return;

  const total = donations.reduce((sum, d) => sum + parseFloat(d.amount), 0);
  document.getElementById("totalDonations").textContent = formatCurrency(total);
  document.getElementById("donorCount").textContent = donations.length;

  displayDonationHistory();
}

function displayDonationHistory() {
  const container = document.getElementById("donationList");
  if (!container) return;

  container.innerHTML = "";

  if (donations.length === 0) {
    container.innerHTML = `<div class="empty-state">No donations yet. Be the first to contribute!</div>`;
    return;
  }

  const sortedDonations = [...donations].sort((a, b) => new Date(b.date) - new Date(a.date));

  sortedDonations.forEach(donation => {
    const item = document.createElement("div");
    item.className = "history-item";

    item.innerHTML = `
      <div class="history-item-content">
        <h4>${donation.name}</h4>
        <p>${formatDate(donation.date)}</p>
        ${donation.message ? `<p>"${donation.message}"</p>` : ''}
      </div>
      <div class="history-item-amount">${formatCurrency(donation.amount)}</div>
    `;

    container.appendChild(item);
  });
}

function displayAdminDonations() {
  const total = donations.reduce((sum, d) => sum + parseFloat(d.amount), 0);
  const avg = donations.length > 0 ? total / donations.length : 0;

  document.getElementById("adminTotalDonations").textContent = formatCurrency(total);
  document.getElementById("adminDonorCount").textContent = donations.length;
  document.getElementById("adminAvgDonation").textContent = formatCurrency(avg);

  const container = document.getElementById("donationRecords");
  if (!container) return;

  container.innerHTML = "";

  if (donations.length === 0) {
    container.innerHTML = `<div class="empty-state">No donations recorded yet</div>`;
    return;
  }

  const sortedDonations = [...donations].sort((a, b) => new Date(b.date) - new Date(a.date));

  sortedDonations.forEach(donation => {
    const record = document.createElement("div");
    record.className = "record-item";

    record.innerHTML = `
      <div class="record-content">
        <h4>${donation.name}</h4>
        <p>${formatDate(donation.date)}</p>
        ${donation.message ? `<p>${donation.message}</p>` : ''}
      </div>
      <div>
        <div class="record-amount">${formatCurrency(donation.amount)}</div>
      </div>
    `;

    container.appendChild(record);
  });
}

// ================= SERVICE REQUEST MODULE =================
function submitRequest() {
  const name = document.getElementById("requestorName").value.trim();
  const category = document.getElementById("serviceCategory").value;
  const description = document.getElementById("serviceRequest").value.trim();

  if (!name || !category || !description) {
    showNotification("Please fill all required fields", "error");
    return;
  }

  const categoryLabels = {
    health: "Health & Wellness",
    education: "Education",
    environment: "Environment",
    disaster: "Disaster Relief",
    other: "Other"
  };

  requests.push({
    id: Date.now(),
    name,
    category,
    categoryLabel: categoryLabels[category],
    description,
    status: "pending",
    date: new Date().toISOString()
  });

  saveData();

  showNotification("Service request submitted successfully!", "success");
  document.getElementById("serviceForm").reset();
  displayServiceRequests();
}

function displayServiceRequests() {
  const container = document.getElementById("serviceRequestList");
  if (!container) return;

  container.innerHTML = "";

  if (requests.length === 0) {
    container.innerHTML = `<div class="empty-state">No service requests yet</div>`;
    return;
  }

  const sortedRequests = [...requests].sort((a, b) => new Date(b.date) - new Date(a.date));

  sortedRequests.forEach(request => {
    const item = document.createElement("div");
    item.className = "history-item";

    item.innerHTML = `
      <div class="history-item-content">
        <h4>${request.name}</h4>
        <p><strong>${request.categoryLabel}</strong> | ${formatDate(request.date)}</p>
        <p style="margin-top: 8px;">${request.description}</p>
      </div>
    `;

    container.appendChild(item);
  });
}

function displayAdminRequests() {
  const container = document.getElementById("requestRecords");
  if (!container) return;

  container.innerHTML = "";

  if (requests.length === 0) {
    container.innerHTML = `<div class="empty-state">No service requests yet</div>`;
    return;
  }

  const sortedRequests = [...requests].sort((a, b) => new Date(b.date) - new Date(a.date));

  sortedRequests.forEach(request => {
    const record = document.createElement("div");
    record.className = "record-item";

    record.innerHTML = `
      <div class="record-content">
        <h4>${request.name}</h4>
        <p><strong>${request.categoryLabel}</strong> | ${formatDate(request.date)}</p>
        <p style="margin-top: 8px; line-height: 1.6;">${request.description}</p>
      </div>
    `;

    container.appendChild(record);
  });
}

// ================= STATISTICS MODULE =================
function updateStatistics() {
  const totalEnrollments = events.reduce((sum, e) => sum + e.students.length, 0);
  const totalDonated = donations.reduce((sum, d) => sum + parseFloat(d.amount), 0);

  document.getElementById("statTotalEvents").textContent = events.length;
  document.getElementById("statUserEnrollments").textContent = totalEnrollments;
  document.getElementById("statTotalDonated").textContent = formatCurrency(totalDonated);
  document.getElementById("statServiceRequests").textContent = requests.length;
}

async function updateAnalytics() {
    try {
        const [eventsData, enrollmentsData, donationsData, requestsData] = await Promise.all([
            apiRequest('get_events.php'),
            apiRequest('get_enrollments.php'),
            apiRequest('get_donations.php'),
            apiRequest('get_service_requests.php')
        ]);

        const totalEvents = eventsData.events.length;
        const totalEnrollments = enrollmentsData.enrollments.length;
        const totalDonations = donationsData.stats.total_amount;
        const totalRequests = requestsData.total;

        document.getElementById('analyticsEvents').textContent = totalEvents;
        document.getElementById('analyticsEnrollments').textContent = totalEnrollments;
        document.getElementById('analyticsDonations').textContent = formatCurrency(totalDonations);
        document.getElementById('analyticsRequests').textContent = totalRequests;

    } catch (error) {
        console.error('Failed to update analytics:', error);
    }
}

// ================= DATA MANAGEMENT =================
function exportData() {
  const data = {
    events,
    donations,
    requests,
    exportDate: new Date().toISOString()
  };

  const dataStr = JSON.stringify(data, null, 2);
  const dataBlob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `nss-portal-data-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();

  showNotification("Data exported successfully!", "success");
}

function clearAllData() {
  if (confirm("Are you sure you want to clear ALL data? This action cannot be undone!")) {
    if (confirm("This will delete all events, enrollments, donations, and requests. Continue?")) {
      events = [];
      donations = [];
      requests = [];
      studentEnrollments = {};
      saveData();
      showNotification("All data has been cleared", "success");
      location.reload();
    }
  }
}


// ================= INITIALIZATION =================
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOMContentLoaded fired');
    console.log('Current URL:', window.location.href);
    console.log('API_BASE resolved to:', API_BASE);

    // Check for required elements
    const eventsTab = document.getElementById('events-tab');
    const eventList = document.getElementById('eventList');
    console.log('events-tab element found:', !!eventsTab);
    console.log('eventList element found:', !!eventList);

    // Set up form submission for admin
    const eventForm = document.getElementById('eventForm');
    if (eventForm) {
        eventForm.addEventListener('submit', createEvent);
    }

    // Initialize based on page
    const isAdminPage = document.getElementById('create-tab') !== null;
    const isStudentPage = document.getElementById('events-tab') !== null;

    console.log('isAdminPage:', isAdminPage);
    console.log('isStudentPage:', isStudentPage);

    if (isAdminPage) {
        // Admin page initialization
        updateLastUpdated();
        setInterval(updateLastUpdated, 1000);
        switchAdminTab('create');
        // Load initial data
        loadAdminEvents();
        loadEnrollments();
        loadDonations();
        loadServiceRequests();
    } else if (isStudentPage) {
        // Student page initialization
        console.log('Initializing student page...');
        updateLastUpdated();
        setInterval(updateLastUpdated, 1000);
        switchTab('events');
        // Load initial data
        console.log('Calling displayStudentEvents...');
        displayStudentEvents();
    }
});
