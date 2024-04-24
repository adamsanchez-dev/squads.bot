import { GuildMember } from "discord.js";
import { guildMemberAddHandler } from "events/guildMemberAdd";
import ProfileSchema from "models/ProfileSchema";

const mockFindOneAndUpdate = jest.fn();
ProfileSchema.findOneAndUpdate = mockFindOneAndUpdate;

const consoleSpy = jest.spyOn(console, "log");

describe("guildMemberAdd", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("Add member to the database", async () => {
    const mockGuildMember = {
      id: "123456",
      displayName: "testUser",
      user: {
        id: "123456",
        username: "testUser",
      },
    } as unknown as GuildMember;

    mockFindOneAndUpdate.mockResolvedValueOnce(null);

    await guildMemberAddHandler(mockGuildMember);

    expect(mockFindOneAndUpdate).toHaveBeenCalledWith(
      { profileId: mockGuildMember.id },
      {
        displayName: mockGuildMember.displayName,
        username: mockGuildMember.user.username,
      },
      { new: true, upsert: true },
    );
  });

  afterAll(() => {
    consoleSpy.mockRestore();
  });
});
