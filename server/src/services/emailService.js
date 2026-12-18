import {Resend} from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendEmail(email){

    const {data, error} = await resend.emails.send({
        from : email.sender,
        to : email.recipient,
        subject : email.subject,
        html : email.message,
    });

    if(error) {
        throw new Error({error});
    }

    console.log({data});
}

export {sendEmail};