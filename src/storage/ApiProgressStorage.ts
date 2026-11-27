import { ProgressStorage, Rating, UserProgressState } from './ProgressStorage';

/**
 * Phase 2 storage adapter (Spring Boot 3 REST API). Same contract as LocalProgressStorage:
 * the server must set `attemptedAt` on /attempt and on /rate.
 */
export class ApiProgressStorage implements ProgressStorage {
  constructor(private readonly baseUrl: string, private readonly token: string) {}

  private async request(path: string, init: RequestInit = {}): Promise<UserProgressState> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.token}`,
        ...(init.headers ?? {}),
      },
    });
    if (!res.ok) throw new Error(`Progress API ${path} failed with ${res.status}`);
    return res.json();
  }

  load(): Promise<UserProgressState> {
    return this.request('/api/progress');
  }

  saveAttempt(key: string, answerText: string): Promise<UserProgressState> {
    return this.request('/api/progress/attempt', {
      method: 'POST',
      body: JSON.stringify({ key, answerText }),
    });
  }

  saveRating(key: string, rating: Rating, answerText: string): Promise<UserProgressState> {
    return this.request('/api/progress/rate', {
      method: 'POST',
      body: JSON.stringify({ key, rating, answerText }),
    });
  }

  importState(json: string): Promise<UserProgressState> {
    return this.request('/api/progress/import', { method: 'POST', body: json });
  }

  async exportState(): Promise<string> {
    return JSON.stringify(await this.load(), null, 2);
  }
}
