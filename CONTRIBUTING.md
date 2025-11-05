# Contributing to RenewXHub

Thank you for your interest in contributing to RenewXHub! This document provides guidelines and information for contributors.

## 🤝 How to Contribute

### Reporting Issues
- Use the GitHub issue tracker to report bugs
- Include detailed information about the issue
- Provide steps to reproduce the problem
- Include screenshots if applicable

### Suggesting Features
- Open an issue with the "feature request" label
- Describe the feature and its benefits
- Explain how it aligns with the project goals

### Code Contributions
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Make your changes
4. Add tests if applicable
5. Commit your changes (`git commit -m 'Add your feature'`)
6. Push to your branch (`git push origin feature/your-feature`)
7. Open a Pull Request

## 📋 Development Guidelines

### Code Style
- Use ESLint and Prettier for formatting
- Follow React best practices
- Use meaningful variable and function names
- Add comments for complex logic

### Commit Messages
- Use clear and descriptive commit messages
- Start with a verb (Add, Fix, Update, Remove)
- Keep the first line under 50 characters
- Add detailed description if needed

### Testing
- Write tests for new features
- Ensure all tests pass before submitting
- Include both unit and integration tests

## 🛠️ Development Setup

### Prerequisites
- Node.js (v18+)
- MongoDB
- Git

### Local Development
```bash
# Clone your fork
git clone https://github.com/yourusername/renewxhub.git
cd renewxhub

# Install dependencies
cd server && npm install
cd ../client && npm install

# Set up environment variables
cp server/.env.example server/.env
# Edit server/.env with your configuration

# Start development servers
cd server && npm run dev
cd client && npm run dev
```

## 🌱 Environmental Focus

When contributing, please consider:
- Environmental impact of features
- Accuracy of carbon calculations
- User education and awareness
- Sustainability best practices

## 📞 Questions?

If you have questions about contributing, please:
- Check existing issues and discussions
- Open a new issue for clarification
- Contact the maintainers

Thank you for helping make RenewXHub better! 🌍