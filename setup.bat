@echo off
echo ========================================
echo    NSS Portal Setup Script
echo ========================================
echo.

REM Check if PHP is available
php --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: PHP is not installed or not in PATH.
    echo Please install PHP and add it to your PATH.
    echo Download from: https://windows.php.net/download
    pause
    exit /b 1
)

REM Check if MySQL is available
mysql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: MySQL client not found in PATH.
    echo You will need to set up the database manually.
    echo.
    goto :skip_db
)

REM Create database
echo Creating database...
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS nss_portal;"

if %errorlevel% neq 0 (
    echo Failed to create database. Please check your MySQL credentials.
    goto :skip_db
)

REM Import schema
echo Importing database schema...
mysql -u root -p nss_portal < backend\database.sql

if %errorlevel% neq 0 (
    echo Failed to import database schema.
    goto :skip_db
)

echo Database setup completed successfully!
goto :start_server

:skip_db
echo.
echo Database setup skipped or failed.
echo Please set up the database manually:
echo 1. Create database: nss_portal
echo 2. Import backend/database.sql
echo.

:start_server
echo Starting PHP development server...
echo.
echo Access the application at:
echo Admin Portal: http://localhost:8000/frontend/admin.html
echo Student Portal: http://localhost:8000/frontend/index.html
echo Home Page: http://localhost:8000/frontend/home.html
echo.
echo Press Ctrl+C to stop the server
echo.

php -S localhost:8000 -t .

pause