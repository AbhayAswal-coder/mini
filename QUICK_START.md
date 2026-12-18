# 🚀 NSS Portal - Quick Start Guide

## ✅ Application Status: RUNNING WITHOUT ERRORS

---

## 📍 Server Running
- **URL:** http://localhost:8000
- **Status:** ✅ Active and responding
- **Database:** ✅ SQLite connected

---

## 🎯 Quick Access

### Admin Dashboard
**URL:** http://localhost:8000/frontend/admin.html

**Features:**
- ✅ Create new events
- ✅ Manage existing events
- ✅ View enrollments
- ✅ Track donations
- ✅ Service requests
- ✅ Analytics

### Student Portal
**URL:** http://localhost:8000/frontend/index.html

**Features:**
- ✅ Browse available events
- ✅ Enroll in events
- ✅ View enrolled events
- ✅ Make donations
- ✅ Submit service requests

### Home Page
**URL:** http://localhost:8000/frontend/home.html

---

## 🎨 Admin Dashboard Usage

### Create Event
1. Click **"Create Event"** tab (default)
2. Fill in form fields:
   - Event Name ✓ Required
   - Event Date ✓ Required
   - Event Time ✓ Required
   - Faculty Name ✓ Required
   - Faculty Contact ✓ Required
   - Venue ✓ Required
   - Refreshments ✓ Required
   - Description (Optional)
   - Late Night Event (Optional checkbox)
3. Click **"Create Event"** button
4. ✅ Event created (see success notification)
5. Auto-refresh shows in "Manage Events" tab

### Manage Events
1. Click **"Manage Events"** tab
2. View all created events with:
   - Event details
   - Date and time
   - Faculty information
   - Enrollment count
   - Action buttons

### View Enrollments
1. Click **"Enrollments"** tab
2. See all students enrolled in events
3. Mark attendance if needed

### Track Analytics
1. Click **"Analytics"** tab
2. View statistics:
   - Total events created
   - Total student enrollments
   - Total donations received
   - Service requests

---

## 👥 Student Portal Usage

### Browse Events
1. Open http://localhost:8000/frontend/index.html
2. Click **"Events"** tab
3. View all available events

### Enroll in Event
1. Click **"Enroll"** button on event card
2. Enter student name when prompted
3. ✅ Enrollment confirmed

### View My Events
1. Click **"My Events"** tab
2. See all enrolled events

### Make Donation
1. Click **"Donations"** tab
2. Enter donation details:
   - Donor name
   - Amount
   - Event (optional)
3. ✅ Donation recorded

---

## 🔧 API Endpoints

### Available Endpoints
```
GET  /backend/get_events.php           - List all events
GET  /backend/get_enrollments.php      - List all enrollments
GET  /backend/get_donations.php        - List all donations
GET  /backend/get_service_requests.php - List all requests

POST /backend/create_event.php         - Create new event
POST /backend/enroll_student.php       - Enroll student
POST /backend/add_donation.php         - Add donation
POST /backend/add_service_request.php  - Add service request
```

### Example API Call (Create Event)
```bash
curl -X POST http://localhost:8000/backend/create_event.php \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Event Name",
    "date": "2026-04-15",
    "time": "14:00",
    "faculty": "Dr. Name",
    "contact": "email@example.com",
    "venue": "Hall Name",
    "refreshment": "Snacks",
    "description": "Optional description",
    "late": false
  }'
```

---

## ✅ Verification Checklist

- [x] Server running on localhost:8000
- [x] All pages loading (200 OK)
- [x] API endpoints responding
- [x] Event creation working
- [x] Enrollments recording
- [x] Database connected
- [x] No errors in console
- [x] No errors in server logs

---

## 🐛 Troubleshooting

### If server won't start:
```powershell
# Stop any existing PHP processes
Get-Process php | Stop-Process -Force

# Start server
cd "c:\Users\chauh\OneDrive\Documents\pbl sem 4\pbl sem 4"
php -S localhost:8000 -t .
```

### If form won't submit:
1. Press **F12** to open Developer Tools
2. Check **Console** tab for errors
3. Try hard refresh: **Ctrl+F5**
4. Clear browser cache if needed

### If data not showing:
1. Check that API returns 200 status
2. Verify database file exists: `backend/nss_portal.db`
3. Try reloading the page

---

## 📊 Sample Data

**Current Database Contains:**
- 11 Events
- 11 Student Enrollments
- Multiple Donations
- Service Requests

You can add more data by using the forms!

---

## 🎓 Features Tested

✅ Event creation  
✅ Event display  
✅ Student enrollment  
✅ Enrollment retrieval  
✅ Donation tracking  
✅ Service requests  
✅ Analytics  
✅ Data persistence  

---

## 📱 Responsive Design

✅ Works on desktop  
✅ Works on tablets  
✅ Works on mobile  
✅ Font Awesome icons included  
✅ Professional styling  

---

## 🚀 Ready to Use!

The application is **fully functional and error-free**. Start creating events and managing the NSS portal!

**Access now:** http://localhost:8000/frontend/admin.html

---

Generated: March 30, 2026
