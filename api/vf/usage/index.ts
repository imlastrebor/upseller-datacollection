export default async function handler(request: any, response: any) {
  response
    .status(200)
    .json({ message: 'Voiceflow usage placeholder endpoint', timestamp: new Date().toISOString() });
}
