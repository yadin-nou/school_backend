import {
  sendUserEmailNotificationUpdatePasswordTempalte,
  sendUserOTPCodeTemplate,
  userAccountActivatedNotificationTem,
  userActivationUrlEMailTemplate,
  type EmailUser,
} from "./emailTemplate.js";
import { emailTransporter } from "./transport.js";

export const userActivationUrlEmail = async (obj: EmailUser) => {
  try {
    const transporter = emailTransporter(); // ← call it as a function here

    const info = await transporter.sendMail(
      userActivationUrlEMailTemplate(obj),
    );
    //console.log(info);
    return { status: "success", info };
  } catch (error) {
    //console.error("Failed to send activation email:", error);
    // if (error instanceof Error) {
    const message =
      error instanceof Error ? error.message : "Failed to send email";
    return { status: "error" as const, message };
    // }
  }
};

export const userAccountActivatedNotificationEmail = async (obj: EmailUser) => {
  try {
    const transporter = emailTransporter(); // ← call it as a function here

    const info = await transporter.sendMail(
      userAccountActivatedNotificationTem(obj),
    );

    //console.log(info);
    return { status: "success", info };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to send notification email";

    return { status: "error", message };
  }
};

export type UserOTP = {
  email: string;
  name: string;
  otp: string;
};

export const sendUserOTPCodeService = async (obj: UserOTP) => {
  try {
    const transporter = emailTransporter(); // ← call it as a function here

    const info = await transporter.sendMail(sendUserOTPCodeTemplate(obj));
    //console.log(info);
    return { status: "success", info };
  } catch (error) {
    if (error instanceof Error) {
      console.error("Failed to send OTP email:", error);
      (error as Error & { statusCode: number }).statusCode = 401;
      return { status: "error", message: error.message };
    }
  }
};

export const sendUserEmailNotificationUpdatePasswordService = async (
  obj: EmailUser,
) => {
  try {
    const transporter = emailTransporter(); // ← call it as a function here

    const info = await transporter.sendMail(
      sendUserEmailNotificationUpdatePasswordTempalte(obj),
    );

    //console.log(info);
    return { status: "success", info };
  } catch (error) {
    if (error instanceof Error) {
      console.error("Failed to update password:", error);
      (error as Error & { statusCode: number }).statusCode = 401;
      return { status: "error", message: error.message };
    }
  }
};

// export const sendUserEmailNotificationBorrowService = async (obj) => {
//   try {
//     const transporter = emailTransporter(); // ← call it as a function here

//     const info = await transporter.sendMail(
//       sendUserEmailNotificationBorrowTemplate(obj),
//     );

//     //console.log(info);
//     return { status: "success", info };
//   } catch (error) {
//     console.error("Failed to update password:", error);
//     return { status: "error", message: error.message };
//   }
// };

// export const sendUserEmailNotificationReturnService = async (obj) => {
//   try {
//     const transporter = emailTransporter(); // ← call it as a function here

//     const info = await transporter.sendMail(
//       sendUserEmailNotificationReturnTemplate(obj),
//     );

//     //console.log(info);
//     return { status: "success", info };
//   } catch (error) {
//     console.error("Failed to update password:", error);
//     return { status: "error", message: error.message };
//   }
// };
