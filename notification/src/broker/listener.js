import { subscribeToQueue } from "./rabbit.js";
import sendEmail from "../utils/email.js";

function startListener() {

    subscribeToQueue("user_registered", async (msg) => {

        const {email, role, fullname: {firstName, lastName}} = msg;
        const template = `
            <h1>Welcome to Spotify Piper, ${firstName} ${lastName}!</h1>
            <p>Thank you for registering with us. We're excited to have you on board as a ${role}.</p>
            <p>Feel free to explore our features and let us know if you have any questions.</p>
            <p>Best regards,<br/>The Spotify Piper Team</p>
        `;
        await sendEmail(email, "Welcome to Spotify Piper!", "Thank you for registering with us.", template);
    });
}

export default startListener;