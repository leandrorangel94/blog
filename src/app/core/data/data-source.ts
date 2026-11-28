import { Provider } from '@angular/core';
import { CMS_CONFIG } from '../../../environments/cms.config';
import { AdminRepository } from './admin.repository';
import { MockAdminRepository } from './mock/mock-admin.repository';
import { MockPostRepository } from './mock/mock-post.repository';
import { SanityAdminRepository } from './sanity/sanity-admin.repository';
import { MockPageRepository } from './mock/mock-page.repository';
import { PageRepository } from './page.repository';
import { PostRepository } from './post.repository';
import { SanityPageRepository } from './sanity/sanity-page.repository';
import { HttpSanityClient, SanityClient } from './sanity/sanity.client';
import { SanityPostRepository } from './sanity/sanity-post.repository';

/** true quando o CMS não está configurado e o site usa dados de EXEMPLO. */
export const IS_DEMO_DATA = !CMS_CONFIG.projectId;

/** Escolhe a fonte de dados: Sanity (se SANITY_PROJECT_ID estiver definido) ou mock. */
export function provideDataSource(): Provider[] {
  return IS_DEMO_DATA
    ? [
        { provide: PostRepository, useClass: MockPostRepository },
        { provide: AdminRepository, useClass: MockAdminRepository },
        { provide: PageRepository, useClass: MockPageRepository },
      ]
    : [
        { provide: SanityClient, useClass: HttpSanityClient },
        { provide: PostRepository, useClass: SanityPostRepository },
        { provide: AdminRepository, useClass: SanityAdminRepository },
        { provide: PageRepository, useClass: SanityPageRepository },
      ];
}
