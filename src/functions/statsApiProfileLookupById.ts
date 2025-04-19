export const statsApiProfileLookupById = async ({
  profileId,
}: {
  profileId: string;
}) => {
  const url = `${process.env.STATS_API_URL}/profiles/${profileId}`;
  const response = await fetch(url, {
    headers: {
      "X-Api-Key": `${process.env.STATS_API_KEY}`,
    },
  });
  const data = await response.json();
  return data;
};
