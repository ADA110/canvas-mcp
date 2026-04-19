export interface Course {
  id: number;
  name: string;
  course_code: string;
  enrollment_term_id: number;
  start_at: string | null;
  end_at: string | null;
}

export interface Assignment {
  id: number;
  name: string;
  description: string | null;
  due_at: string | null;
  points_possible: number | null;
  submission_types: string[];
  has_submitted_submissions: boolean;
  html_url: string;
}

export interface Module {
  id: number;
  name: string;
  position: number;
  state: string;
  items_count: number;
}

export interface ModuleItem {
  id: number;
  title: string;
  type: string;
  position: number;
  html_url: string | null;
  content_id: number | null;
  completion_requirement?: {
    type: string;
    completed: boolean;
  };
}

export interface Announcement {
  id: number;
  title: string;
  message: string;
  posted_at: string;
  author: { display_name: string };
  html_url: string;
}

export interface CalendarEvent {
  id: number | string;
  title: string;
  type: string;
  html_url: string;
  assignment?: {
    due_at: string | null;
    course_id: number;
    points_possible: number | null;
  };
  start_at?: string;
  end_at?: string;
  context_name?: string;
}

export class CanvasClient {
  private baseUrl: string;
  private token: string;

  constructor() {
    const baseUrl = process.env.CANVAS_BASE_URL;
    const token = process.env.CANVAS_API_TOKEN;
    if (!baseUrl) throw new Error("CANVAS_BASE_URL environment variable is required");
    if (!token) throw new Error("CANVAS_API_TOKEN environment variable is required");
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.token = token;
  }

  private async fetchAll<T>(path: string, params: Record<string, string> = {}): Promise<T[]> {
    const query = new URLSearchParams({ per_page: "50", ...params });
    let url: string | null = `${this.baseUrl}/api/v1${path}?${query}`;
    const results: T[] = [];

    while (url) {
      const currentUrl: string = url;
      const res: Response = await fetch(currentUrl, {
        headers: { Authorization: `Bearer ${this.token}` },
      });
      if (!res.ok) {
        throw new Error(`Canvas API error ${res.status}: ${await res.text()}`);
      }
      const data = (await res.json()) as T[];
      results.push(...data);

      // Follow pagination via Link header
      const link: string = res.headers.get("Link") ?? "";
      const next: string | null = link.match(/<([^>]+)>;\s*rel="next"/)?.[1] ?? null;
      url = next;
    }

    return results;
  }

  private async fetchOne<T>(path: string): Promise<T> {
    const res = await fetch(`${this.baseUrl}/api/v1${path}`, {
      headers: { Authorization: `Bearer ${this.token}` },
    });
    if (!res.ok) {
      throw new Error(`Canvas API error ${res.status}: ${await res.text()}`);
    }
    return res.json() as Promise<T>;
  }

  getCourses(): Promise<Course[]> {
    return this.fetchAll<Course>("/courses", { enrollment_state: "active" });
  }

  getAssignments(courseId: string): Promise<Assignment[]> {
    return this.fetchAll<Assignment>(`/courses/${courseId}/assignments`, {
      order_by: "due_at",
    });
  }

  getAssignment(courseId: string, assignmentId: string): Promise<Assignment> {
    return this.fetchOne<Assignment>(`/courses/${courseId}/assignments/${assignmentId}`);
  }

  getModules(courseId: string): Promise<Module[]> {
    return this.fetchAll<Module>(`/courses/${courseId}/modules`);
  }

  getModuleItems(courseId: string, moduleId: string): Promise<ModuleItem[]> {
    return this.fetchAll<ModuleItem>(`/courses/${courseId}/modules/${moduleId}/items`);
  }

  getAnnouncements(courseId: string): Promise<Announcement[]> {
    return this.fetchAll<Announcement>(`/courses/${courseId}/discussion_topics`, {
      only_announcements: "true",
      per_page: "20",
    });
  }

  getUpcomingEvents(): Promise<CalendarEvent[]> {
    return this.fetchAll<CalendarEvent>("/users/self/upcoming_events");
  }
}
