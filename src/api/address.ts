/** Read when a request arrives, not when the shop is built, so one build runs anywhere. */
export const apiUrl = () => (process.env.API_URL ?? 'http://localhost:5000').replace(/\/$/, '');
