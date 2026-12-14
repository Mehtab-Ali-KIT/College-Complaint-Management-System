const nodemailer = require("nodemailer");

let cachedTransporter = null;
let cachedAuthKey = "";

const escapeHtml = (value = "") =>
    String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

const getTransporter = () => {
    const user = (process.env.EMAIL_USER || "").trim();
    const pass = (process.env.EMAIL_PASS || "").replace(/\s+/g, "").trim();

    if (!user || !pass) {
        return null;
    }

    const authKey = `${user}:${pass}`;
    if (!cachedTransporter || cachedAuthKey !== authKey) {
        cachedTransporter = nodemailer.createTransport({
            service: "gmail",
            auth: { user, pass }
        });
        cachedAuthKey = authKey;
    }

    return { transporter: cachedTransporter, sender: user };
};

const sendMailSafe = async ({ to, subject, text, html }) => {
    const recipients = Array.isArray(to)
        ? [...new Set(to.map((e) => (e || "").trim()).filter(Boolean))]
        : (to || "").trim();

    if (!recipients || (Array.isArray(recipients) && recipients.length === 0)) {
        return { sent: false, reason: "No recipient email address" };
    }

    const config = getTransporter();
    if (!config) {
        console.warn(`[EmailService] EMAIL_USER or EMAIL_PASS not configured in backend/.env. Skipped email ("${subject}") to:`, recipients);
        return { sent: false, reason: "Email credentials not configured" };
    }

    try {
        const fromAddress = (process.env.EMAIL_FROM || "").trim() || `"EduGrievance Portal" <${config.sender}>`;
        const info = await config.transporter.sendMail({
            from: fromAddress,
            to: recipients,
            subject,
            text,
            html
        });
        console.log(`[EmailService] Sent "${subject}" to`, recipients, `(messageId: ${info.messageId})`);
        return { sent: true, messageId: info.messageId };
    } catch (error) {
        console.error(`[EmailService] Failed to send "${subject}":`, error.message);
        return { sent: false, reason: error.message };
    }
};

const wrapEmailLayout = ({ badge, heading, intro, rows, footerNote }) => {
    const rowsHtml = rows
        .map(
            ([label, value]) => `
                <tr>
                    <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;font-weight:600;width:140px;vertical-align:top;">${escapeHtml(label)}</td>
                    <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:14px;vertical-align:top;">${escapeHtml(value)}</td>
                </tr>`
        )
        .join("");

    return `
        <div style="font-family:'Segoe UI',Arial,sans-serif;background:#f1f5f9;padding:24px;">
            <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 8px 24px rgba(15,23,42,0.08);">
                <div style="background:linear-gradient(135deg,#0f172a 0%,#1e1b4b 60%,#4f46e5 100%);padding:22px 24px;color:#ffffff;">
                    <div style="display:inline-block;background:rgba(255,255,255,0.16);padding:4px 12px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;margin-bottom:8px;">
                        ${escapeHtml(badge)}
                    </div>
                    <h2 style="margin:0;font-size:20px;line-height:1.3;">${escapeHtml(heading)}</h2>
                </div>
                <div style="padding:22px 24px;">
                    <p style="margin:0 0 16px;color:#334155;font-size:14px;line-height:1.6;">${escapeHtml(intro)}</p>
                    <table style="width:100%;border-collapse:collapse;background:#f8fafc;border-radius:10px;overflow:hidden;border:1px solid #e2e8f0;">
                        ${rowsHtml}
                    </table>
                    <p style="margin:18px 0 0;color:#64748b;font-size:12px;line-height:1.5;">${escapeHtml(footerNote)}</p>
                </div>
            </div>
        </div>
    `;
};

const sendComplaintFiledToAdmin = async ({ complaint, student, categoryName, adminEmails }) => {
    const envAdminEmail = (process.env.ADMIN_EMAIL || "").trim();
    const filteredDbAdmins = (adminEmails || []).filter(
        (email) => email && (!envAdminEmail || email.toLowerCase() !== "admin@college.edu")
    );
    const recipients = envAdminEmail
        ? [envAdminEmail, ...filteredDbAdmins]
        : adminEmails;

    const subject = `[EduGrievance] New Complaint Filed: ${complaint.complaintId} (${complaint.priority})`;
    const text = [
        `A new complaint has been filed by a student.`,
        `Complaint ID: ${complaint.complaintId}`,
        `Student: ${student?.name || "Student"} (${student?.email || "N/A"})`,
        `Category: ${categoryName || "General"}`,
        `Priority: ${complaint.priority}`,
        `Subject: ${complaint.subject}`,
        `Description: ${complaint.description}`
    ].join("\n");

    const html = wrapEmailLayout({
        badge: "New Student Complaint",
        heading: `Complaint ${complaint.complaintId} Submitted`,
        intro: "A student has filed a new complaint in the College Complaint Management Portal. Please review and assign it to a staff member.",
        rows: [
            ["Complaint ID", complaint.complaintId],
            ["Student", `${student?.name || "Student"} (${student?.email || "N/A"})`],
            ["Category", categoryName || "General"],
            ["Priority", complaint.priority],
            ["Subject", complaint.subject],
            ["Description", complaint.description]
        ],
        footerNote: "Log in to the Admin Panel to assign this complaint to a staff member."
    });

    return sendMailSafe({ to: recipients, subject, text, html });
};

const sendComplaintAssignedToStaff = async ({ complaint, staff, student, categoryName, assignedBy, remarks }) => {
    const subject = `[EduGrievance] Complaint Assigned to You: ${complaint.complaintId}`;
    const text = [
        `Hello ${staff.name},`,
        ``,
        `A complaint has been assigned to you.`,
        `Complaint ID: ${complaint.complaintId}`,
        `Subject: ${complaint.subject}`,
        `Category: ${categoryName || "General"}`,
        `Priority: ${complaint.priority}`,
        `Student: ${student?.name || "Student"} (${student?.email || "N/A"})`,
        `Assigned By: ${assignedBy?.name || "Admin"}`,
        `Remarks: ${remarks || "None"}`,
        `Description: ${complaint.description}`
    ].join("\n");

    const html = wrapEmailLayout({
        badge: "New Task Assignment",
        heading: `Assigned: ${complaint.complaintId}`,
        intro: `Hello ${staff.name}, you have been assigned a campus complaint to investigate and resolve.`,
        rows: [
            ["Complaint ID", complaint.complaintId],
            ["Subject", complaint.subject],
            ["Category", categoryName || "General"],
            ["Priority", complaint.priority],
            ["Student", `${student?.name || "Student"} (${student?.email || "N/A"})`],
            ["Assigned By", assignedBy?.name || "Admin"],
            ["Instructions", remarks || "No additional remarks"],
            ["Description", complaint.description]
        ],
        footerNote: "Please sign in to the Staff Dashboard to update status and resolution notes."
    });

    return sendMailSafe({ to: staff.email, subject, text, html });
};

const sendComplaintResolvedToStudent = async ({ complaint, student, categoryName, resolutionNotes }) => {
    if (!student?.email) {
        return { sent: false, reason: "Student email not available" };
    }

    const subject = `[EduGrievance] Complaint Resolved: ${complaint.complaintId}`;
    const text = [
        `Hello ${student.name || "Student"},`,
        ``,
        `Your complaint (${complaint.complaintId}) has been marked as Resolved.`,
        `Subject: ${complaint.subject}`,
        `Category: ${categoryName || "General"}`,
        `Resolution Notes: ${resolutionNotes || "Your issue has been resolved by the campus team."}`,
        ``,
        `Thank you for using EduGrievance.`
    ].join("\n");

    const html = wrapEmailLayout({
        badge: "Complaint Resolved",
        heading: `${complaint.complaintId} Has Been Resolved`,
        intro: `Hello ${student.name || "Student"}, good news! Your submitted complaint has been resolved.`,
        rows: [
            ["Complaint ID", complaint.complaintId],
            ["Subject", complaint.subject],
            ["Category", categoryName || "General"],
            ["Status", "Resolved"],
            ["Resolution Notes", resolutionNotes || "Resolved by the assigned staff member."],
            ["Resolved On", new Date(complaint.resolvedAt || Date.now()).toLocaleString()]
        ],
        footerNote: "You can view the full timeline and submit feedback from your Student Dashboard."
    });

    return sendMailSafe({ to: student.email, subject, text, html });
};

module.exports = {
    sendComplaintFiledToAdmin,
    sendComplaintAssignedToStaff,
    sendComplaintResolvedToStudent
};
