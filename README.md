# DevDharaAgro

Sustainable farming & agricultural solutions platform featuring a customer-facing catalog, AI Crop Doctor consultation tools, farm machinery rental/purchase fleet, customer account portal, and an admin management dashboard.

## Project Structure

```text
Devdhara-agro/
├── admin/          # Admin management portal (HTML, CSS, JS)
├── backend/        # PHP REST API endpoints, DB config, and JSON fallback storage
├── database/       # MySQL schema and setup/migration scripts
├── frontend/       # Customer website pages, CSS, JS, and images
├── .htaccess       # Clean URL routing and directory security rules
├── index.php       # Universal fallback router
└── LICENSE
```

## Local Setup (XAMPP)

1. Place this folder inside `C:\xampp\htdocs\Devdhara-agro`.
2. Start **Apache** and **MySQL** in XAMPP Control Panel.
3. Initialize the database by running `php database/setup_db.php` (or via the Admin Panel's **Database & Sync** tab).
4. Open the app in your browser:
   - Customer Site: `http://localhost/Devdhara-agro/`
   - Admin Panel: `http://localhost/Devdhara-agro/admin/` (username: `admin`)
   - Demo Customer Account: `john@example.com` / `user123`
