CREATE DATABASE business_process_db;

\c business_process_db;

CREATE TABLE business_processes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE process_steps (
    id SERIAL PRIMARY KEY,
    process_id INTEGER REFERENCES business_processes(id) ON DELETE CASCADE,
    step_number INTEGER NOT NULL,
    step_name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(process_id, step_number)
);

CREATE TABLE process_history (
    id SERIAL PRIMARY KEY,
    process_id INTEGER REFERENCES business_processes(id) ON DELETE CASCADE,
    step_id INTEGER REFERENCES process_steps(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL,
    previous_data JSONB,
    new_data JSONB,
    hash VARCHAR(64) NOT NULL,
    previous_hash VARCHAR(64),
    block_index INTEGER NOT NULL DEFAULT 0,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_process_steps_process_id ON process_steps(process_id);
CREATE INDEX idx_process_history_process_id ON process_history(process_id);
CREATE INDEX idx_process_history_hash ON process_history(hash);

INSERT INTO business_processes (name, description) VALUES 
('Purchase Order Process', 'Complete purchase order workflow from request to invoice');

INSERT INTO process_steps (process_id, step_number, step_name, description) VALUES 
(1, 1, 'Solicitud de Cotización', 'Request quotation from suppliers'),
(1, 2, 'Orden de Compra', 'Generate purchase order'),
(1, 3, 'Solicitud de compra', 'Internal purchase request approval'),
(1, 4, 'Recepción de compra', 'Receive purchased items'),
(1, 5, 'Registro de Factura', 'Register invoice in system');