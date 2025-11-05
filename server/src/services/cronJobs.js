import cron from 'node-cron';
import { updateRenewableDataCron } from './renewableDataService.js';
import colors from 'colors';

// Update renewable data every 15 minutes
export function startRenewableDataCron() {
  cron.schedule('*/15 * * * *', async () => {
    console.log('🔄 Updating renewable energy data...'.yellow);
    try {
      await updateRenewableDataCron();
      console.log('✅ Renewable data updated successfully'.green);
    } catch (error) {
      console.error('❌ Error updating renewable data:'.red, error.message);
    }
  });
  
  console.log('📅 Renewable data cron job started (every 15 minutes)'.cyan);
}

// Clean up old data every day at midnight
export function startDataCleanupCron() {
  cron.schedule('0 0 * * *', async () => {
    console.log('🧹 Starting daily data cleanup...'.yellow);
    try {
      // Keep only last 90 days of renewable data
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      
      // Only try to clean up if mongoose is available
      try {
        const { default: RenewableData } = await import('../models/RenewableData.js');
        const deletedCount = await RenewableData.deleteMany({
          date: { $lt: ninetyDaysAgo }
        });
        
        console.log(`🗑️ Cleaned up ${deletedCount.deletedCount} old renewable data records`.green);
      } catch (dbError) {
        console.log('⚠️ Database not available for cleanup - skipping'.yellow);
      }
    } catch (error) {
      console.error('❌ Error during data cleanup:'.red, error.message);
    }
  });
  
  console.log('📅 Data cleanup cron job started (daily at midnight)'.cyan);
}

// Start all cron jobs
export function startAllCronJobs() {
  startRenewableDataCron();
  startDataCleanupCron();
  console.log('🚀 All cron jobs started successfully'.green.bold);
}