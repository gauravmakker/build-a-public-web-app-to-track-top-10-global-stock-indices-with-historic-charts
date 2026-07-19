import cron from 'node-cron';

const DEFAULT_CRON = '15 21 * * 1-5';

export function startDailyUpdate({ service, logger = console, cronExpression = process.env.REFRESH_CRON || DEFAULT_CRON } = {}) {
  if (!service) throw new Error('service is required to start daily updates');

  const task = cron.schedule(cronExpression, async () => {
    try {
      const result = await service.refreshAllIndices();
      logger.info?.('Daily index refresh finished', result);
    } catch (error) {
      logger.error?.('Daily index refresh failed', error);
    }
  });

  return task;
}
