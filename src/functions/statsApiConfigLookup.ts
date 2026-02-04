export const statsApiConfigLookup = async () => {
  if (!process.env.STATS_API_URL || !process.env.STATS_API_KEY) {
    throw new Error("STATS_API_URL y STATS_API_KEY deben estar definidos en las variables de entorno");
  }
  
  const url = `${process.env.STATS_API_URL}/config`;
  const response = await fetch(url, {
    headers: {
      "X-Api-Key": `${process.env.STATS_API_KEY}`,
    },
  });
  const data = await response.json();
  return data;
};
