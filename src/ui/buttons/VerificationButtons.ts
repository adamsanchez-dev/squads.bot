import { ButtonStyle } from "discord.js";
import { ButtonRows } from "ui/buttons/ButtonRows";

export function VerificationButtons() {
  return ButtonRows({
    buttons: [
      {
        customId: "open-verification",
        style: ButtonStyle.Success,
        label: "VERIFICACIÓN",
      },
    ],
  });
}
