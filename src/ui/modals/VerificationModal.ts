import { TextInputStyle } from "discord.js";
import { Modal } from "ui/modals/Modal";

export function VerificationModal() {
  return Modal({
    modal: {
      customId: "submit-verification",
      title: "Verificación",
    },
    inputs: [
      {
        customId: "username",
        label: "Nombre de usuario",
        placeholder: "Nombre de usuario",
        style: TextInputStyle.Short,
        max: 24,
        min: 3,
        required: true,
      },
    ],
  });
}
