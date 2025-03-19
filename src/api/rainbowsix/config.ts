// config.ts
export const API_URL = process.env['API_BASE_URL'];

export const getHeaders = () => ({
  "x-api-key": `${process.env['API_TOKEN']}`,
  "Content-Type": "application/json",
});