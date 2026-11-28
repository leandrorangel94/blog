import { Observable } from 'rxjs';
import { AdminPostSummary } from '../models/admin.model';

/** Dados do painel do editor: artigos publicados e agendados (público, sem segredos). */
export abstract class AdminRepository {
  abstract list(): Observable<readonly AdminPostSummary[]>;
}
