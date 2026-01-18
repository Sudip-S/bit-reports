// app/api/submit-report/route.js
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, department, role, tasks, totalHours, difficulties, nextDayPlan } = body;

    // 1. Insert into Supabase
    const { error } = await supabase.from("reports").insert([
      {
        employee_name: name,
        department,
        role,
        tasks, // Now includes status inside the JSON
        total_hours: totalHours,
        difficulties,
        next_day_plan: nextDayPlan
      },
    ]);

    if (error) throw error;

    // 2. Format Email Table
    const tasksTableRows = tasks.map(t => {
      const statusColor = t.status === 'Completed' ? 'green' : 'orange';
      return `
        <tr>
          <td style="border: 1px solid #ddd; padding: 8px;">${t.activity}</td>
          <td style="border: 1px solid #ddd; padding: 8px;">${t.start} - ${t.end}</td>
          <td style="border: 1px solid #ddd; padding: 8px; color: ${statusColor}; font-weight: bold;">${t.status}</td>
        </tr>
      `;
    }).join("");

    // 3. Send Email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: "info.bityantra@gmail.com",
      subject: `Daily Report: ${name} (${new Date().toLocaleDateString()})`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px;">
          <h2 style="color: #2563EB;">Daily Activity Report</h2>
          <p><b>Employee:</b> ${name}</p>
          <p><b>Role:</b> ${role} (${department})</p>
          
          <h3>Tasks Log</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Activity</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Time</th>
                <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${tasksTableRows}
            </tbody>
          </table>
          <p align="right"><b>Total Hours: ${totalHours}</b></p>

          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">

          <h3 style="color: #444;">Review</h3>
          <p><b>⚠️ Difficulties Faced:</b><br/> ${difficulties || "None"}</p>
          <p><b>🚀 Plan for Tomorrow:</b><br/> ${nextDayPlan}</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ message: "Success" }, { status: 200 });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json({ error: "Failed to submit" }, { status: 500 });
  }
}