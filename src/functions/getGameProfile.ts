import { statsapiLookup } from "./statsapiLookup";

export const getGameProfile = async ({
  username,
  platform,
}: {
  username: string;
  platform: string;
}) => {
  const gameProfile = await statsapiLookup({
    displayName: username,
    platform: platform,
  });
  console.log(gameProfile);
  return gameProfile;
};
