import { Resend } from 'resend';

interface EmailParams {
    to: string;
    subject: string;
    body: string;
}

export async function sendEmail(params: EmailParams): Promise<void> {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
        throw new Error('RESEND_API_KEY is not set in environment variables');
    }

    const resend = new Resend(apiKey);

    try {
        const { data, error } = await resend.emails.send({
            from: 'Acme <onboarding@resend.dev>',
            to: params.to,
            subject: params.subject,
            html: `<strong>${params.body}</strong>`,
        });

        if (error) {
            console.error('❌ Email failed:', error);
            throw new Error(error.message);
        }

        console.log('✉️  Email sent:', data);
    } catch (error) {
        console.error('❌ Email failed:', error);
        throw error;
    }
}