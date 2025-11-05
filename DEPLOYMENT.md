# 🚀 Deployment Guide

This guide covers deploying RenewXHub to various platforms.

## 📋 Prerequisites

- GitHub account
- MongoDB Atlas account (for database)
- OpenWeatherMap API key
- Deployment platform account (Vercel, Netlify, Heroku, etc.)

## 🗄️ Database Setup (MongoDB Atlas)

1. **Create MongoDB Atlas Account**
   - Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Sign up for a free account

2. **Create a Cluster**
   - Choose the free tier (M0)
   - Select a region close to your users
   - Create the cluster

3. **Configure Database Access**
   - Go to Database Access
   - Add a new database user
   - Set username and password
   - Grant read/write access

4. **Configure Network Access**
   - Go to Network Access
   - Add IP Address: `0.0.0.0/0` (allow from anywhere)
   - Or add specific IP addresses for security

5. **Get Connection String**
   - Go to Clusters → Connect
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database password

## 🌐 Frontend Deployment (Vercel)

### Option 1: Deploy from GitHub

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to [Vercel](https://vercel.com)
   - Sign up with GitHub
   - Import your repository
   - Select the `client` folder as root directory

3. **Configure Build Settings**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

4. **Add Environment Variables**
   ```
   VITE_API_URL=https://your-backend-url.herokuapp.com
   ```

### Option 2: Manual Deployment

1. **Build the Project**
   ```bash
   cd client
   npm run build
   ```

2. **Deploy to Vercel**
   ```bash
   npm install -g vercel
   vercel --prod
   ```

## 🖥️ Backend Deployment (Heroku)

### Option 1: Heroku CLI

1. **Install Heroku CLI**
   - Download from [Heroku CLI](https://devcenter.heroku.com/articles/heroku-cli)

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create Heroku App**
   ```bash
   cd server
   heroku create your-app-name
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set MONGO_URI=your_mongodb_atlas_connection_string
   heroku config:set JWT_SECRET=your_jwt_secret
   heroku config:set OPENWEATHER_API_KEY=your_api_key
   ```

5. **Deploy**
   ```bash
   git add .
   git commit -m "Deploy to Heroku"
   git push heroku main
   ```

### Option 2: GitHub Integration

1. **Create Heroku App**
   - Go to [Heroku Dashboard](https://dashboard.heroku.com)
   - Create new app
   - Choose app name and region

2. **Connect GitHub**
   - Go to Deploy tab
   - Connect to GitHub
   - Select your repository
   - Enable automatic deploys

3. **Set Environment Variables**
   - Go to Settings tab
   - Click "Reveal Config Vars"
   - Add all environment variables from `.env.example`

4. **Deploy**
   - Go to Deploy tab
   - Click "Deploy Branch"

## 🐳 Docker Deployment

### Create Dockerfiles

**Backend Dockerfile** (`server/Dockerfile`):
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 8000

CMD ["npm", "start"]
```

**Frontend Dockerfile** (`client/Dockerfile`):
```dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose

**docker-compose.yml**:
```yaml
version: '3.8'

services:
  backend:
    build: ./server
    ports:
      - "8000:8000"
    environment:
      - NODE_ENV=production
      - MONGO_URI=${MONGO_URI}
      - JWT_SECRET=${JWT_SECRET}
      - OPENWEATHER_API_KEY=${OPENWEATHER_API_KEY}
    depends_on:
      - mongodb

  frontend:
    build: ./client
    ports:
      - "80:80"
    depends_on:
      - backend

  mongodb:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db

volumes:
  mongodb_data:
```

### Deploy with Docker

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## ☁️ AWS Deployment

### Using AWS Elastic Beanstalk

1. **Install EB CLI**
   ```bash
   pip install awsebcli
   ```

2. **Initialize EB Application**
   ```bash
   cd server
   eb init
   ```

3. **Create Environment**
   ```bash
   eb create production
   ```

4. **Set Environment Variables**
   ```bash
   eb setenv NODE_ENV=production MONGO_URI=your_connection_string
   ```

5. **Deploy**
   ```bash
   eb deploy
   ```

## 🔧 Environment Variables

### Backend (.env)
```env
NODE_ENV=production
PORT=8000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/renewxhub
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=30d
BCRYPT_ROUNDS=12
OPENWEATHER_API_KEY=your_api_key
RATE_LIMIT_WINDOW_MS=300000
RATE_LIMIT_MAX_REQUESTS=500
ADMIN_EMAIL=admin@renewxhub.com
ADMIN_PASSWORD=secure_admin_password
```

### Frontend (.env)
```env
VITE_API_URL=https://your-backend-url.com
```

## 🔒 Security Checklist

- [ ] Environment variables are secure
- [ ] Database access is restricted
- [ ] HTTPS is enabled
- [ ] API keys are not exposed
- [ ] CORS is properly configured
- [ ] Rate limiting is enabled
- [ ] Input validation is implemented
- [ ] Error messages don't expose sensitive info

## 📊 Monitoring

### Health Checks
- Set up health check endpoints
- Monitor API response times
- Track error rates
- Monitor database performance

### Logging
- Implement structured logging
- Set up log aggregation
- Monitor application logs
- Set up alerts for errors

## 🚀 Performance Optimization

### Backend
- Enable gzip compression
- Implement caching strategies
- Optimize database queries
- Use connection pooling

### Frontend
- Enable code splitting
- Optimize images and assets
- Implement lazy loading
- Use CDN for static assets

## 🔄 CI/CD Pipeline

### GitHub Actions Example

**.github/workflows/deploy.yml**:
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: |
        cd server && npm ci
        cd ../client && npm ci
    
    - name: Run tests
      run: |
        cd server && npm test
        cd ../client && npm test
    
    - name: Deploy to Heroku
      uses: akhileshns/heroku-deploy@v3.12.12
      with:
        heroku_api_key: ${{secrets.HEROKU_API_KEY}}
        heroku_app_name: "your-app-name"
        heroku_email: "your-email@example.com"
```

## 📞 Support

If you encounter issues during deployment:
1. Check the deployment logs
2. Verify environment variables
3. Test API endpoints
4. Check database connectivity
5. Review security settings

For additional help, please open an issue on GitHub.

---

**Happy Deploying! 🚀**