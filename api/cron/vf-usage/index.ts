export default async function handler(request: any, response: any) {
  response.status(200).json({
    message: 'Cron placeholder for aggregating Voiceflow usage',
    timestamp: new Date().toISOString(),
  });
}
