export interface IGeneralRoles {
  platform: {
    emoji: string;
    id: string;
    name: string;
  }[];
  region: {
    emoji: string;
    id: string;
    name: string;
  }[];
}

export interface IGuildSettings {
  guild: {
    id: string;
    protectedChannels: string[];
    creationChannel: string;
    emergencyChannel: string;
    protectedRoles: string[];
    generalRoles: IGeneralRoles;
  };
}