import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Link, LinkStats, CreateLinkDto } from '../models';

@Injectable({ providedIn: 'root' })
export class LinkService {
  constructor(private api: ApiService) {}

  getLinks()                              { return this.api.get<Link[]>('/links'); }
  getLink(code: string)                   { return this.api.get<Link>(`/links/${code}`); }
  createLink(dto: CreateLinkDto)          { return this.api.post<Link>('/links', dto); }
  updateLink(code: string, dto: Partial<CreateLinkDto & { active: boolean }>) {
    return this.api.put<Link>(`/links/${code}`, dto);
  }
  deleteLink(code: string)                { return this.api.delete<void>(`/links/${code}`); }
  getStats(code: string)                  { return this.api.get<LinkStats>(`/links/${code}/stats`); }
}