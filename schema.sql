
-- D1 Migration Schema

DROP TABLE IF EXISTS about;
CREATE TABLE about (
  id INTEGER PRIMARY KEY,
  intro TEXT,
  tech_stack TEXT
);

DROP TABLE IF EXISTS projects;
CREATE TABLE projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT,
  description TEXT,
  image_url TEXT,
  repo_url TEXT,
  tech_stack TEXT
);

DROP TABLE IF EXISTS experience;
CREATE TABLE experience (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company TEXT,
  role TEXT,
  duration TEXT,
  contributions TEXT
);

-- Seed Initial Data
INSERT INTO about (id, intro, tech_stack) VALUES (1, 'Hello! I am a senior frontend engineer specializing in high-performance React applications. Passionate about UI/UX and modern web standards.', '[]');

INSERT INTO projects (title, description, image_url, repo_url, tech_stack) VALUES 
('RAG CLI', 'A powerful Command Line Interface for Retrieval Augmented Generation, enabling efficient document querying and context management.', '/projects/RAG_CLI.png', 'https://github.com/MohammedAyaan23/RAG-CLI', '[{"name":"Python","iconUrl":""},{"name":"LangChain","iconUrl":""}]'),
('Nebula Message', 'A real-time messaging application featuring end-to-end encryption and a modern, responsive UI.', '/projects/Nebula_Message.png', 'https://github.com/MohammedAyaan23/Nebula-Message', '[{"name":"React","iconUrl":""},{"name":"Firebase","iconUrl":""}]');

INSERT INTO experience (company, role, duration, contributions) VALUES ('Tech Corp', 'Senior Engineer', '2021 - Present', '["Led the migration to Vite", "Improved performance by 40%"]');
