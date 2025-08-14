-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'underwriter',
    company VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Submissions table
CREATE TABLE IF NOT EXISTS submissions (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    broker_name VARCHAR(255) NOT NULL,
    broker_email VARCHAR(255) NOT NULL,
    line_of_business VARCHAR(100) NOT NULL,
    premium_amount DECIMAL(15,2),
    status VARCHAR(50) DEFAULT 'pending',
    priority VARCHAR(20) DEFAULT 'medium',
    risk_rating VARCHAR(20),
    extracted_data JSONB,
    documents JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_to INTEGER REFERENCES users(id),
    due_date TIMESTAMP
);

-- Communications table
CREATE TABLE IF NOT EXISTS communications (
    id SERIAL PRIMARY KEY,
    submission_id INTEGER REFERENCES submissions(id),
    type VARCHAR(50) NOT NULL, -- 'email', 'note', 'system'
    from_email VARCHAR(255),
    to_email VARCHAR(255),
    subject VARCHAR(500),
    content TEXT,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Analytics table
CREATE TABLE IF NOT EXISTS analytics (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(15,2),
    period_start DATE,
    period_end DATE,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT INTO users (email, name, role, company) VALUES
('john.doe@mga.com', 'John Doe', 'senior_underwriter', 'MGA Insurance'),
('jane.smith@mga.com', 'Jane Smith', 'underwriter', 'MGA Insurance'),
('admin@mga.com', 'Admin User', 'admin', 'MGA Insurance')
ON CONFLICT (email) DO NOTHING;
