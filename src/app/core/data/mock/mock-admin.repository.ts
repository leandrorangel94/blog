import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AdminPostSummary } from '../../models/admin.model';
import { AdminRepository } from '../admin.repository';
import { MOCK_POSTS } from './mock-data';

/** ⚠️ Dados de EXEMPLO do painel (modo demonstração). */
@Injectable()
export class MockAdminRepository extends AdminRepository {
  list(): Observable<readonly AdminPostSummary[]> {
    return of(
      MOCK_POSTS.filter((p) => p.status !== 'draft')
        .map((p): AdminPostSummary => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          status: p.status === 'scheduled' ? 'scheduled' : 'published',
          publishedAt: p.publishedAt,
          updatedAt: p.updatedAt,
          categoryName: p.category.name,
          views: p.views,
        }))
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    );
  }
}
