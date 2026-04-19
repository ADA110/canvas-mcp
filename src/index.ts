#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { CanvasClient } from "./canvas.js";

const server = new McpServer({ name: "canvas", version: "1.0.0" });
const canvas = new CanvasClient();

// ── list_courses ──────────────────────────────────────────────────────────────
server.tool(
  "list_courses",
  "List all active Canvas courses you are enrolled in",
  {},
  async () => {
    const courses = await canvas.getCourses();
    if (courses.length === 0) return text("No active courses found.");
    const lines = courses.map(
      (c) => `[${c.id}] ${c.name} (${c.course_code})`
    );
    return text(`Active courses:\n${lines.join("\n")}`);
  }
);

// ── list_assignments ──────────────────────────────────────────────────────────
server.tool(
  "list_assignments",
  "List all assignments for a Canvas course",
  { courseId: z.string().describe("Canvas course ID (get from list_courses)") },
  async ({ courseId }) => {
    const assignments = await canvas.getAssignments(courseId);
    if (assignments.length === 0) return text("No assignments found for this course.");
    const lines = assignments.map((a) => {
      const due = a.due_at ? new Date(a.due_at).toLocaleString() : "No due date";
      const pts = a.points_possible != null ? ` — ${a.points_possible} pts` : "";
      const submitted = a.has_submitted_submissions ? " ✓" : "";
      return `[${a.id}] ${a.name}${pts}${submitted}\n  Due: ${due}`;
    });
    return text(`Assignments for course ${courseId}:\n\n${lines.join("\n\n")}`);
  }
);

// ── get_assignment ────────────────────────────────────────────────────────────
server.tool(
  "get_assignment",
  "Get full details for a specific assignment including description",
  {
    courseId: z.string().describe("Canvas course ID"),
    assignmentId: z.string().describe("Assignment ID (get from list_assignments)"),
  },
  async ({ courseId, assignmentId }) => {
    const a = await canvas.getAssignment(courseId, assignmentId);
    const due = a.due_at ? new Date(a.due_at).toLocaleString() : "No due date";
    const pts = a.points_possible != null ? `${a.points_possible} pts` : "ungraded";
    const types = a.submission_types.join(", ");
    // Strip HTML tags from description for plain-text display
    const desc = a.description
      ? a.description.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
      : "No description";
    return text(
      `${a.name}\nID: ${a.id} | Due: ${due} | Points: ${pts}\nSubmission types: ${types}\nURL: ${a.html_url}\n\n${desc}`
    );
  }
);

// ── list_modules ──────────────────────────────────────────────────────────────
server.tool(
  "list_modules",
  "List all modules for a Canvas course",
  { courseId: z.string().describe("Canvas course ID") },
  async ({ courseId }) => {
    const modules = await canvas.getModules(courseId);
    if (modules.length === 0) return text("No modules found for this course.");
    const lines = modules.map(
      (m) => `[${m.id}] ${m.name} (${m.items_count} items, state: ${m.state})`
    );
    return text(`Modules for course ${courseId}:\n${lines.join("\n")}`);
  }
);

// ── list_module_items ─────────────────────────────────────────────────────────
server.tool(
  "list_module_items",
  "List all items inside a specific module",
  {
    courseId: z.string().describe("Canvas course ID"),
    moduleId: z.string().describe("Module ID (get from list_modules)"),
  },
  async ({ courseId, moduleId }) => {
    const items = await canvas.getModuleItems(courseId, moduleId);
    if (items.length === 0) return text("No items found in this module.");
    const lines = items.map((item) => {
      const completed = item.completion_requirement?.completed ? " ✓" : "";
      return `[${item.id}] ${item.title} (${item.type})${completed}`;
    });
    return text(`Items in module ${moduleId}:\n${lines.join("\n")}`);
  }
);

// ── list_announcements ────────────────────────────────────────────────────────
server.tool(
  "list_announcements",
  "List recent announcements for a Canvas course",
  { courseId: z.string().describe("Canvas course ID") },
  async ({ courseId }) => {
    const announcements = await canvas.getAnnouncements(courseId);
    if (announcements.length === 0) return text("No announcements found.");
    const lines = announcements.map((a) => {
      const posted = new Date(a.posted_at).toLocaleString();
      const body = a.message.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      return `[${a.id}] ${a.title}\nPosted by ${a.author.display_name} on ${posted}\n${body}`;
    });
    return text(`Announcements for course ${courseId}:\n\n${lines.join("\n\n---\n\n")}`);
  }
);

// ── list_upcoming_events ──────────────────────────────────────────────────────
server.tool(
  "list_upcoming_events",
  "List upcoming calendar events and assignment due dates across all courses",
  {},
  async () => {
    const events = await canvas.getUpcomingEvents();
    if (events.length === 0) return text("No upcoming events.");
    const lines = events.map((e) => {
      const date = e.assignment?.due_at ?? e.start_at ?? "Unknown date";
      const dateStr = date !== "Unknown date" ? new Date(date).toLocaleString() : date;
      const course = e.context_name ? ` [${e.context_name}]` : "";
      const pts =
        e.assignment?.points_possible != null
          ? ` — ${e.assignment.points_possible} pts`
          : "";
      return `${dateStr}${course}: ${e.title}${pts}`;
    });
    return text(`Upcoming events:\n\n${lines.join("\n")}`);
  }
);

// ── helpers ───────────────────────────────────────────────────────────────────
function text(t: string) {
  return { content: [{ type: "text" as const, text: t }] };
}

// ── start ─────────────────────────────────────────────────────────────────────
const transport = new StdioServerTransport();
await server.connect(transport);
