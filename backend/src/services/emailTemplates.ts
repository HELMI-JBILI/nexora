interface BaseParams {
  candidateName: string;
  positionTitle: string;
  applicationNumber: string;
}

const wrapper = (bodyHtml: string) => `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background-color:#0B1220;font-family:'Segoe UI',Helvetica,Arial,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0B1220;padding:32px 0;">
      <tr>
        <td align="center">
          <table width="560" cellpadding="0" cellspacing="0" style="background-color:#FFFFFF;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background:linear-gradient(135deg,#0B1220 0%,#1E3A8A 100%);padding:28px 32px;">
                <span style="color:#FFFFFF;font-size:22px;font-weight:700;letter-spacing:1px;">NIVZORA</span>
                <div style="color:#9DB2E8;font-size:12px;letter-spacing:2px;margin-top:4px;">TECHNOLOGY. PEOPLE. FUTURE.</div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;color:#111827;font-size:15px;line-height:1.6;">
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;background-color:#F3F4F6;color:#6B7280;font-size:12px;">
                This is an automated message from Nivzora Recruitment. Please do not reply directly to this email unless a reply address is provided.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

export function applicationReceivedTemplate(p: BaseParams & { submissionDate: string }) {
  return {
    subject: "Nivzora — Application Received",
    html: wrapper(`
      <p>Dear ${p.candidateName},</p>
      <p>Thank you for applying to <strong>${p.positionTitle}</strong> at Nivzora. We have successfully received your application.</p>
      <p style="background:#F0F4FF;border-radius:8px;padding:16px;margin:20px 0;">
        <strong>Application Number:</strong> ${p.applicationNumber}<br/>
        <strong>Position:</strong> ${p.positionTitle}<br/>
        <strong>Submitted:</strong> ${p.submissionDate}
      </p>
      <p>Our recruitment team will carefully review your application. If you are shortlisted, you will be invited to an online interview conducted in English.</p>
      <p>The initial decision on your application will be sent to this email address.</p>
      <p>Thank you for your interest in building the future with Nivzora.</p>
      <p>— The Nivzora Recruitment Team</p>
    `),
  };
}

export function interviewInvitedTemplate(p: BaseParams) {
  return {
    subject: "Nivzora — Application Update",
    html: wrapper(`
      <p>Dear ${p.candidateName},</p>
      <p>Congratulations — after reviewing your application for <strong>${p.positionTitle}</strong> (${p.applicationNumber}), we would like to invite you to the next stage of our recruitment process.</p>
      <p style="background:#F0F4FF;border-radius:8px;padding:16px;margin:20px 0;">
        <strong>Next Stage:</strong> Online Interview — English Language
      </p>
      <p>Our team will follow up separately with the interview date, time, and meeting link.</p>
      <p>We look forward to speaking with you.</p>
      <p>— The Nivzora Recruitment Team</p>
    `),
  };
}

export function applicationRejectedTemplate(p: BaseParams) {
  return {
    subject: "Nivzora — Application Update",
    html: wrapper(`
      <p>Dear ${p.candidateName},</p>
      <p>Thank you for your interest in the <strong>${p.positionTitle}</strong> position at Nivzora, and for the time you invested in your application (${p.applicationNumber}).</p>
      <p>After careful review, we have decided not to move forward with your application at this time. This decision does not diminish your qualifications — we simply had a limited number of positions and a highly competitive pool of candidates.</p>
      <p>We encourage you to apply again for future opportunities that match your profile.</p>
      <p>We wish you all the best in your career.</p>
      <p>— The Nivzora Recruitment Team</p>
    `),
  };
}

export function interviewScheduledTemplate(
  p: BaseParams & { scheduledAt: string; meetingUrl?: string }
) {
  return {
    subject: "Nivzora — Your Interview Is Scheduled",
    html: wrapper(`
      <p>Dear ${p.candidateName},</p>
      <p>Your online interview for <strong>${p.positionTitle}</strong> (${p.applicationNumber}) has been scheduled.</p>
      <p style="background:#F0F4FF;border-radius:8px;padding:16px;margin:20px 0;">
        <strong>Date & Time:</strong> ${p.scheduledAt}<br/>
        ${p.meetingUrl ? `<strong>Meeting Link:</strong> <a href="${p.meetingUrl}">${p.meetingUrl}</a>` : ""}
        <br/><strong>Language:</strong> English
      </p>
      <p>Please join a few minutes early and ensure a stable internet connection.</p>
      <p>— The Nivzora Recruitment Team</p>
    `),
  };
}

export function finalAcceptedTemplate(p: BaseParams) {
  return {
    subject: "Nivzora — Congratulations! Offer Update",
    html: wrapper(`
      <p>Dear ${p.candidateName},</p>
      <p>We are delighted to inform you that you have been selected to join Nivzora for the <strong>${p.positionTitle}</strong> position (${p.applicationNumber}).</p>
      <p>Our team will reach out shortly with next steps regarding your onboarding.</p>
      <p>Welcome to Nivzora — we're excited to build the future with you.</p>
      <p>— The Nivzora Recruitment Team</p>
    `),
  };
}

export function finalRejectedTemplate(p: BaseParams) {
  return {
    subject: "Nivzora — Application Outcome",
    html: wrapper(`
      <p>Dear ${p.candidateName},</p>
      <p>Thank you for completing the interview process for the <strong>${p.positionTitle}</strong> position (${p.applicationNumber}).</p>
      <p>After careful consideration, we have decided to move forward with another candidate for this role. This was a difficult decision given the strength of your interview.</p>
      <p>We encourage you to apply again in the future, and we wish you continued success in your career.</p>
      <p>— The Nivzora Recruitment Team</p>
    `),
  };
}
