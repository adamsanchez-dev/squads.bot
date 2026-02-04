import dayjs from "dayjs";

export const statsApiProfileLookupById = async ({
  profileId,
}: {
  profileId: string;
}) => {
  if (!process.env.STATS_API_URL || !process.env.STATS_API_KEY) {
    throw new Error("STATS_API_URL y STATS_API_KEY deben estar definidos en las variables de entorno");
  }
  
  const url = `${process.env.STATS_API_URL}/profiles/${profileId}`;

  // First API call
  const firstResponse = await fetch(url, {
    headers: {
      "X-Api-Key": `${process.env.STATS_API_KEY}`,
    },
  });
  const firstData = await firstResponse.json();

  // Check if updatedAt is older than 6 minutes
  const updatedAt = dayjs(firstData.updatedAt);
  const sixMinutesAgo = dayjs().subtract(6, "minute");

  if (updatedAt.isBefore(sixMinutesAgo)) {
    // Second API call
    const secondResponse = await fetch(url, {
      headers: {
        "X-Api-Key": `${process.env.STATS_API_KEY}`,
      },
    });
    const secondData = await secondResponse.json();

    return secondData; // Return the updated data from the second call
  }

  return firstData; // Return the first data if it's not older than 6 minutes
};
