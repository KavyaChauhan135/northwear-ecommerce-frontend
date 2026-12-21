import { useEffect } from 'react';
import { APP_NAME } from '@/constants';

export const useDocumentTitle = (title?: string) => {
  useEffect(() => {
    document.title = title ? `${title} | ${APP_NAME}` : `${APP_NAME} — Men's Clothing`;
  }, [title]);
};
