# Remont Project Management & Material Swap System

Remont is a comprehensive, full-stack web application built to streamline interior design project workflows, material cataloging, and vendor management for design teams and clients.

## Overview & Architecture

The application is structured to provide a seamless experience across backend and frontend services:
- Backend: Built using Python and Django REST Framework, handling secure API endpoints, database operations via PostgreSQL, and containerized deployment with Docker.
- Frontend: Built with React, featuring a dynamic global navigation bar, role-based page titles, and a specialized material swap catalog.

## Core Features

- Global Navigation & Identity: Unified Navbar component handling brand presentation and secure logout functionality, coupled with dynamic page titles reflecting user names and roles.
- Material Swap Catalog: An interactive catalog view equipped with intelligent frontend deduplication that filters out exact duplicates while keeping distinct brand and store variations properly separated.
- Smart Dynamic Search: Automatically constructs and launches a precise dynamic search URL combining store and material names when a direct product URL is absent.
- Project Dashboard: Role-based management for tracking project statuses, financial summaries, and material lists.

## Technical Stack

- Language & Frameworks: Python, Django REST Framework, React
- Database & Caching: PostgreSQL, Redis, Celery
- DevOps & Tools: Docker, Docker Compose, Git, GitHub Actions CI/CD

## Installation & Getting Started

1. Clone the Repository:
git clone https://github.com/YOUR_USERNAME/remont.git
cd remont

2. Backend Setup:
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver

3. Frontend Setup:
cd frontend
npm install
npm run dev

## License
Developed as a professional portfolio project showcasing full-stack software development expertise.
