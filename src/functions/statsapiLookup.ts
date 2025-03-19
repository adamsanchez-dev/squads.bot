export const statsapiLookup = async ({
  displayName,
  platform,
}: {
  displayName: string;
  platform: string;
}): Promise<{ displayName: string }> => {
  const url = `https://r6.statsapi.net/profiles/lookup?displayName=${displayName}&platform=${platform}`;
  const response = await fetch(url, {
    headers: {
      "X-Api-Key": `${process.env.STATS_API_KEY}`,
    },
  });
  const data = await response.json();
  return data;
};
