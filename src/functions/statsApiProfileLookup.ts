export const statsApiProfileLookup = async ({
  displayName,
  platform,
}: {
  displayName: string;
  platform: string;
}) => {
  const url = `${process.env.STATS_API_URL}/profiles/lookup?displayName=${displayName}&platform=${platform}`;
  const response = await fetch(url, {
    headers: {
      "X-Api-Key": `${process.env.STATS_API_KEY}`,
    },
  });
  const data = await response.json();
  return data;
};
