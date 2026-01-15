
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

INSERT INTO projects (title, description, image_url, repo_url, tech_stack) VALUES ('Project Echo', 'A real-time analytics dashboard built with React and D3.', 'https://picsum.photos/800/450?random=1', 'https://github.com/example/echo', '[]');

INSERT INTO experience (company, role, duration, contributions) VALUES ('Tech Corp', 'Senior Engineer', '2021 - Present', '["Led the migration to Vite", "Improved performance by 40%"]');
