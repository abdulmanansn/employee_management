
CREATE DATABASE IF NOT EXISTS employee_db;

USE employee_db;

CREATE TABLE IF NOT EXISTS employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    department VARCHAR(100) NOT NULL,
    position VARCHAR(100) NOT NULL,
    salary DECIMAL(12,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO employees
(name, email, department, position, salary)
VALUES
('Ahmed Ali', 'ahmed@example.com', 'IT', 'Cloud Engineer', 8000),
('Sara Khan', 'sara@example.com', 'HR', 'HR Manager', 7500),
('John Smith', 'john@example.com', 'Finance', 'Accountant', 6500);
