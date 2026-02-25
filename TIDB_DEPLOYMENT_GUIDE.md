# TiDB Cloud Integration - Deployment Guide

## 🎯 Overview
This guide walks you through deploying your AgriSentry Next.js app with TiDB Cloud integration to Vercel.

## 📋 Prerequisites
- TiDB Cloud free cluster (create at [tidbcloud.com](https://tidbcloud.com))
- Vercel account
- Your Next.js AgriSentry app ready for deployment

## 🗄️ Step 1: Set Up TiDB Cloud Database

### 1.1 Create TiDB Cloud Cluster
1. Go to [TiDB Cloud Console](https://tidbcloud.com)
2. Create a new **Serverless** cluster (free tier)
3. Choose your preferred region
4. Note down your connection details

### 1.2 Create Database Schema
1. Connect to your TiDB cluster using the built-in SQL editor or MySQL client
2. Run the schema script from `scripts/tidb_sensor_schema.sql`:

\`\`\`sql
CREATE DATABASE IF NOT EXISTS agrisentry;
USE agrisentry;

CREATE TABLE sensor_data (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sensor_type VARCHAR(50) NOT NULL,
    value DECIMAL(10,2) NOT NULL,
    unit VARCHAR(10) DEFAULT NULL,
    location VARCHAR(100) DEFAULT NULL,
    farm_section VARCHAR(50) DEFAULT NULL,
    device_id VARCHAR(100) DEFAULT NULL,
    quality_score DECIMAL(3,2) DEFAULT 1.00,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_sensor_type (sensor_type),
    INDEX idx_timestamp (timestamp),
    INDEX idx_device_id (device_id)
);
\`\`\`

### 1.3 Get Connection Details
From your TiDB Cloud dashboard, copy:
- **Host**: `gateway01.ap-northeast-1.prod.aws.tidbcloud.com`
- **Port**: `4000`
- **Username**: `5cojCcf7MA1sbKK.root` (example)
- **Password**: `dTe5hyzosKI79LGQ` (example)
- **Database**: `agrisentry`

## 🚀 Step 2: Deploy to Vercel

### 2.1 Environment Variables Setup
1. Go to your Vercel project dashboard
2. Navigate to **Settings** → **Environment Variables**
3. Add the following variables:

\`\`\`env
TIDB_HOST=your-tidb-host
TIDB_PORT=4000
TIDB_USER=your-tidb-username
TIDB_PASSWORD=your-tidb-password
TIDB_DATABASE=agrisentry
\`\`\`

### 2.2 Deploy Your App
1. Connect your GitHub repository to Vercel
2. Vercel will automatically detect it's a Next.js app
3. Deploy with the environment variables configured

### 2.3 Verify Deployment
1. Visit your deployed app URL
2. Navigate to `/sensors` page
3. Test adding sensor data
4. Test generating random data
5. Verify data appears in TiDB Cloud console

## 🔧 Step 3: Local Development Setup

### 3.1 Environment Variables
Create `.env.local` in your project root:

\`\`\`env
# TiDB Cloud Configuration
TIDB_HOST=gateway01.ap-northeast-1.prod.aws.tidbcloud.com
TIDB_PORT=4000
TIDB_USER=5cojCcf7MA1sbKK.root
TIDB_PASSWORD=dTe5hyzosKI79LGQ
TIDB_DATABASE=agrisentry
\`\`\`

### 3.2 Install Dependencies
\`\`\`bash
npm install mysql2
npm install @types/mysql2 --save-dev
\`\`\`

### 3.3 Run Development Server
\`\`\`bash
npm run dev
\`\`\`

## 📡 API Endpoints

Your app now includes these TiDB-powered endpoints:

### POST `/api/sensors/add`
Add new sensor reading to TiDB
\`\`\`json
{
  "sensor_type": "temperature",
  "value": 24.5,
  "unit": "°C",
  "location": "North Field",
  "farm_section": "A1",
  "device_id": "TEMP_001"
}
\`\`\`

### GET `/api/sensors/list`
Retrieve sensor data from TiDB
- Query params: `limit`, `sensor_type`, `device_id`
- Returns: Latest sensor readings

### POST `/api/sensors/generate-random`
Generate random sensor data for testing
\`\`\`json
{
  "count": 10,
  "sensor_types": ["temperature", "soil_moisture", "light"]
}
\`\`\`

## 🔒 Security Best Practices

1. **Never commit `.env.local`** to version control
2. **Use strong passwords** for TiDB Cloud
3. **Enable IP allowlisting** in TiDB Cloud if needed
4. **Rotate credentials** regularly
5. **Monitor database access** logs

## 🐛 Troubleshooting

### Connection Issues
- Verify TiDB Cloud cluster is running
- Check environment variables are correctly set
- Ensure IP allowlisting includes Vercel's IPs
- Test connection with MySQL client

### Performance Optimization
- Use connection pooling (already implemented)
- Add database indexes for frequently queried columns
- Implement caching for read-heavy operations
- Monitor query performance in TiDB Cloud dashboard

### Error Handling
- Check Vercel function logs for detailed errors
- Verify TiDB Cloud connection limits
- Monitor database performance metrics

## 📊 Monitoring & Maintenance

1. **TiDB Cloud Dashboard**: Monitor database performance
2. **Vercel Analytics**: Track API endpoint usage
3. **Error Logging**: Implement proper error tracking
4. **Backup Strategy**: TiDB Cloud handles automatic backups

## 🎉 Success!

Your AgriSentry app is now successfully integrated with TiDB Cloud and deployed on Vercel. You can:

- ✅ Add sensor data via the web interface
- ✅ Generate random test data
- ✅ View real-time sensor readings
- ✅ Scale automatically with serverless architecture
- ✅ Benefit from TiDB's MySQL compatibility and performance

## 📞 Support

- **TiDB Cloud**: [docs.pingcap.com](https://docs.pingcap.com)
- **Vercel**: [vercel.com/docs](https://vercel.com/docs)
- **Next.js**: [nextjs.org/docs](https://nextjs.org/docs)
