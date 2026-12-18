# NSS Portal - Global Web Application

A comprehensive National Service Scheme (NSS) management system built with PHP, MySQL, and modern web technologies.

## 🚀 Features

- **Admin Dashboard**: Create and manage NSS events
- **Student Portal**: Browse and enroll in events
- **Real-time Analytics**: Track enrollments and statistics
- **Professional UI**: Modern, responsive design
- **Database Backend**: Persistent data storage with MySQL
- **RESTful API**: Clean separation between frontend and backend

## 🛠️ Technology Stack

- **Backend**: PHP 7.4+
- **Database**: MySQL 5.7+
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Custom CSS with Font Awesome icons
- **Architecture**: RESTful API with JSON communication

## 📋 Prerequisites

- PHP 7.4 or higher
- MySQL 5.7 or higher
- Web server (Apache/Nginx) with PHP support
- Modern web browser

## 🔧 Installation & Setup

### 1. PHP Configuration

Ensure the MySQL extension is enabled in your `php.ini` file:

```ini
extension=pdo_mysql
extension=mysqli
```

Restart your web server after making changes.

### 2. Database Setup

1. Create a new MySQL database:
```sql
CREATE DATABASE nss_portal;
```

2. Import the database schema:
```bash
mysql -u username -p nss_portal < backend/database.sql
```

Or run the SQL commands in `backend/database.sql` manually.

### 2. Configuration

Update `backend/config.php` with your database credentials:

```php
$host = 'localhost';
$dbname = 'nss_portal';
$username = 'your_username';
$password = 'your_password';
```

### 3. Web Server Setup

#### Option A: Apache with XAMPP/WAMP
1. Place the project in your web server's document root
2. Ensure PHP and MySQL are running
3. Access via `http://localhost/project-folder/frontend/admin.html`

#### Option B: Nginx
Configure your server block:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/project/frontend;
    index index.html;

    location /backend/ {
        alias /path/to/project/backend/;
        try_files $uri $uri/ =404;

        location ~ \.php$ {
            include fastcgi_params;
            fastcgi_pass unix:/var/run/php/php7.4-fpm.sock;
            fastcgi_param SCRIPT_FILENAME $request_filename;
        }
    }
}
```

### 4. File Permissions

Ensure the web server can write to necessary directories:

```bash
chmod 755 backend/
chmod 644 backend/*.php
```

## 📁 Project Structure

```
nss-portal/
├── backend/
│   ├── config.php          # Database configuration
│   ├── database.sql        # Database schema
│   ├── create_event.php    # Event creation API
│   ├── get_events.php      # Events retrieval API
│   ├── enroll_student.php  # Student enrollment API
│   └── get_enrollments.php # Enrollments retrieval API
├── frontend/
│   ├── index.html          # Student portal
│   ├── admin.html          # Admin dashboard
│   ├── home.html           # Landing page
│   ├── style.css           # Professional styling
│   └── script.js           # Frontend logic
└── README.md               # This file
```

## 🎯 Usage

### Admin Portal
1. Navigate to `admin.html`
2. Create new events with all required details
3. Monitor enrollments and analytics
4. Manage event data

### Student Portal
1. Navigate to `index.html`
2. Browse available events
3. Enroll in events (with parental consent for late events)
4. View enrollment history

## 🔌 API Endpoints

### Events
- `POST /backend/create_event.php` - Create new event
- `GET /backend/get_events.php` - Get all events

### Enrollments
- `POST /backend/enroll_student.php` - Enroll student in event
- `GET /backend/get_enrollments.php` - Get all enrollments

## 🎨 Design Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Modern UI**: Clean, professional interface
- **Intuitive Navigation**: Easy-to-use sidebar navigation
- **Real-time Updates**: Live data synchronization
- **Professional Typography**: Inter font family
- **Consistent Branding**: NSS-themed color scheme

## 🔒 Security Features

- Input validation and sanitization
- SQL injection prevention with prepared statements
- CORS headers for API security
- Error handling without information disclosure

## 🚀 Deployment

### Production Deployment
1. Set up a production web server
2. Configure SSL certificate
3. Update database credentials for production
4. Set appropriate file permissions
5. Configure backup procedures

### Environment Variables
For better security, consider using environment variables:

```php
$host = getenv('DB_HOST') ?: 'localhost';
$dbname = getenv('DB_NAME') ?: 'nss_portal';
$username = getenv('DB_USER') ?: 'root';
$password = getenv('DB_PASS') ?: '';
```

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check database credentials in `config.php`
   - Ensure MySQL server is running
   - Verify database exists

2. **API Calls Failing**
   - Check browser console for errors
   - Verify PHP files are accessible
   - Check CORS settings

3. **Events Not Loading**
   - Ensure database tables are created
   - Check API endpoint URLs
   - Verify PHP error logs

### Debug Mode
Enable error reporting in PHP:

```php
ini_set('display_errors', 1);
error_reporting(E_ALL);
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Check the troubleshooting section
- Review PHP and MySQL error logs

---

**Built with ❤️ for NSS volunteers and administrators**