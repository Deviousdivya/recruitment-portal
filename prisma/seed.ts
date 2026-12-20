// Idempotent seed with synthetic data only. Runs on every deploy.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const JOBS = [
  { title: "Full Stack Developer", department: "Engineering", location: "Pune, India (Hybrid)", type: "FULL_TIME" as const,
    description: "Build and ship features across our Next.js and Node.js platform used by security teams. You will own features end to end, from schema design to polished UI.",
    requirements: "2+ years with TypeScript, React and a SQL database. Comfortable writing tests and reviewing pull requests." },
  { title: "AI/ML Engineer", department: "AI", location: "Remote (India)", type: "FULL_TIME" as const,
    description: "Design retrieval and classification pipelines that power our AI assistant, and evaluate them rigorously.",
    requirements: "Python, embeddings/RAG, evaluation methods. Experience with LLM APIs is a plus." },
  { title: "Cybersecurity Analyst", department: "Security", location: "Bengaluru, India", type: "FULL_TIME" as const,
    description: "Triage alerts, run vulnerability assessments and write clear remediation guidance for customers.",
    requirements: "Knowledge of OWASP Top 10, networking fundamentals and common scanning tools." },
  { title: "Frontend Developer Intern", department: "Engineering", location: "Remote (India)", type: "INTERNSHIP" as const,
    description: "Work with senior engineers on dashboards and accessible component libraries over a 3-month internship.",
    requirements: "Solid HTML, CSS and JavaScript. A portfolio or GitHub profile with at least one real project." },
  { title: "QA Engineer", department: "Quality", location: "Pune, India", type: "CONTRACT" as const,
    description: "Own test plans and automation for our web apps and APIs, and report issues with reproducible steps.",
    requirements: "Experience with Playwright or Cypress, API testing, and writing clear bug reports." },
  { title: "UI/UX Designer", department: "Design", location: "Remote (India)", type: "PART_TIME" as const,
    description: "Design AI assistant experiences in Figma, from flows to high-fidelity screens and design-system components.",
    requirements: "Portfolio demonstrating product thinking, accessibility awareness and Figma proficiency." },
];

const CANDIDATES = [
  ["Aarav Mehta", "aarav@demo.test"], ["Isha Kapoor", "isha@demo.test"], ["Rohan Iyer", "rohan@demo.test"],
  ["Meera Nair", "meera@demo.test"], ["Kabir Singh", "kabir@demo.test"],
] as const;

const STATUSES = ["APPLIED", "SCREENING", "INTERVIEW", "OFFER", "REJECTED"] as const;

async function main() {
  await db.user.upsert({
    where: { email: "admin@demo.test" },
    update: {},
    create: { name: "Demo Admin", email: "admin@demo.test", role: "ADMIN", passwordHash: await bcrypt.hash("Admin@12345", 11) },
  });
  const demo = await db.user.upsert({
    where: { email: "candidate@demo.test" },
    update: {},
    create: { name: "Demo Candidate", email: "candidate@demo.test", passwordHash: await bcrypt.hash("Candidate@123", 11) },
  });

  if ((await db.job.count()) > 0) return console.log("Jobs already seeded");
  const jobs = [];
  for (const j of JOBS) jobs.push(await db.job.create({ data: j }));

  const users = [];
  for (const [name, email] of CANDIDATES)
    users.push(await db.user.upsert({ where: { email }, update: {}, create: { name, email, passwordHash: await bcrypt.hash("Candidate@123", 11) } }));

  let i = 0;
  for (const u of users) {
    for (const job of [jobs[i % jobs.length], jobs[(i + 2) % jobs.length]]) {
      await db.application.create({
        data: {
          jobId: job.id, userId: u.id, phone: `+91 98${String(10000000 + i * 137).slice(0, 8)}`,
          resumeUrl: `https://example.com/resumes/${u.name.split(" ")[0].toLowerCase()}.pdf`,
          coverLetter: `Hello team, I am excited to apply for the ${job.title} role. I have built several projects relevant to this position and would love to contribute.`,
          status: STATUSES[i % STATUSES.length],
          createdAt: new Date(Date.now() - i * 36e5 * 20),
        },
      });
      i++;
    }
  }
  await db.application.create({
    data: { jobId: jobs[0].id, userId: demo.id, phone: "+91 90000 00000", resumeUrl: "https://example.com/resumes/demo.pdf",
      coverLetter: "Sample application from the demo candidate account so the dashboard has something to show.", status: "SCREENING" },
  });
  console.log("Seeded demo data");
}

main().finally(() => db.$disconnect());
