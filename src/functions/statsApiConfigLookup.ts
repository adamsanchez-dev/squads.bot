export const statsApiConfigLookup = async () => {
  const url = `${process.env.STATS_API_URL}/config`;
  const response = await fetch(url, {
    headers: {
      "X-Api-Key": `${process.env.STATS_API_KEY}`,
    },
  });
  const data = await response.json();
  return data;
};
